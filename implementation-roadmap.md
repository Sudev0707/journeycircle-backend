# naviroute Backend — Implementation Roadmap (Auth → Production Deployment)

> Rule for every phase below: do not start the next phase until the current one
> is manually tested and confirmed working. Each step lists what to build and
> how to verify it actually works — not just "should work."

---

## PHASE 1: Boot & Config (foundation — you are here)

**Goal:** server starts, real DB/Redis connections, `/health` reflects true status.

1. `config/env.ts` — Zod-validated env, no silent fallbacks for secrets
2. `infrastructure/database/connection.ts` — real `mongoose.connect()`, throws on failure
3. `infrastructure/redis/client.ts` — real Upstash REST client
4. `app.ts` — Express app: helmet, cors, compression, body parser, sanitization, routes, error handler (all real, none commented out)
5. `index.ts` — boot sequence: connect DB → connect Redis → start HTTP server → graceful shutdown handlers
6. `api/v1/health.route.ts` — `GET /health` that actually checks `mongoose.connection.readyState` and does a Redis ping, returns real status, not a hardcoded `{ ok: true }`

**Verify:** `npm run dev` boots with no errors → `curl localhost:3000/health` returns `200` with real connection states for both DB and Redis.

---

## PHASE 2: Authentication

**Goal:** a user can register, log in, and hit one protected route with a valid JWT.

1. **`models/user/User.model.ts`**
   - Fields: `email` (unique, indexed, lowercase), `password_hash` (`select: false`), `display_name`, `is_verified`, `settings`, `stats`, `oauth_providers`, timestamps
   - Verify: write a throwaway script that creates one user directly via Mongoose and confirms it lands in Atlas

2. **`lib/errors/index.ts`** (if not already real) — `AppError`, `ValidationError`, `AuthError`, `ConflictError`, `NotFoundError` classes with `statusCode` and `code`

3. **`services/auth/auth.service.ts`**
   - `register(email, password, displayName)` — check duplicate email (throw `ConflictError`), `bcrypt.hash(password, env.BCRYPT_ROUNDS)`, save user
   - `login(email, password)` — find user with `+password_hash`, `bcrypt.compare`, throw `AuthError` on mismatch, issue JWT via `jsonwebtoken.sign({ sub, email }, env.JWT_SECRET, { expiresIn, issuer, audience })`
   - Verify: call these two functions directly in a quick test script before wiring to HTTP

4. **`api/middlewares/auth.middleware.ts`**
   - Extract Bearer token, `jsonwebtoken.verify`, attach `req.user`, throw `AuthError` on invalid/expired token
   - No stub allowed here — this must actually reject bad tokens, not pass everything through

5. **`controllers/auth.controller.ts`** — thin layer: parse/validate request body with Zod, call service, return via `sendSuccess`/`sendError`

6. **`api/v1/auth.routes.ts`** — `POST /register`, `POST /login`, mount under `v1Router`

7. **`controllers/user.controller.ts` + route** — `GET /users/me` protected by `auth.middleware`, returns the logged-in user's profile (proves the whole chain works)

**Verify (in this order, in Postman/curl):**
- Register a new user → 201, check Atlas UI to confirm the document exists with a hashed (not plaintext) password
- Register the same email again → 409 Conflict
- Login with correct password → 200 + JWT
- Login with wrong password → 401
- `GET /users/me` with no token → 401
- `GET /users/me` with the JWT from login → 200 with correct user data

Only after all six pass, move to Phase 3.

---

## PHASE 3: OTP Email Verification + OAuth (extends auth)

1. **SendGrid account + `services/email/email.service.ts`** — `sendOtpEmail(to, code)`, real API call, not console.log
2. **OTP flow**: generate 6-digit code, store in Upstash Redis (`otp:{email}`, TTL 300s), `POST /auth/verify-otp` checks and consumes it, `POST /auth/resend-otp` (60s cooldown, also Redis-backed)
3. **Google OAuth**: `POST /auth/google` — verify Google ID token server-side (`google-auth-library`), find-or-create user, issue your own JWT (don't just trust the client's Google token as your session)
4. **Apple OAuth** — same pattern, `apple-signin-auth` or equivalent, can be deferred if not launching iOS immediately

**Verify:** real email arrives in your inbox with a real code; entering the correct code activates the account; wrong/expired code is rejected; Google login round-trips a real Google account into a real Mongo user document.

---

## PHASE 4: Trips (first domain feature)

Build in this exact order — each sub-step is a working slice, not a fragment:

1. `models/trip/Trip.model.ts` — schema per the spec (geo fields, indexes, text index)
2. `services/trip/trip.service.ts` — `startTrip`, `endTrip`, `listTrips` (with pagination/filter/sort), `getTripById`, `updateTrip`, `deleteTrip`, `toggleFavorite`
3. `controllers/trip.controller.ts` + `api/v1/trip.routes.ts` — wire one endpoint at a time (start → list → get-by-id → update → delete → favorite), testing each in Postman before writing the next
4. `models/waypoint/Waypoint.model.ts` + `POST /trips/:id/waypoints` — bulk insert via `bulkWrite`

**Verify:** create a trip, add waypoints, list trips with a filter, fetch one trip's details, delete it — all via real HTTP calls, all landing in and coming from real MongoDB documents.

**Then wire this to the RN app**: replace `AppStateContext`'s in-memory trip mutations with real API calls. This is the point where your frontend and backend actually connect for the first time — don't defer this integration until "everything" is built.

---

## PHASE 5: Partners & Referrals

1. `models/partner/Partner.model.ts`, `models/invitation/Invitation.model.ts`
2. `services/partner/partner.service.ts` — invite, accept, reject, remove, list, nearby (uses `$geoWithin`/`$near` on last known location)
3. Referral service — generate code, validate code, complete registration + auto-link both users as partners
4. Wire endpoints one at a time, same discipline as Phase 4

**Verify:** invite a second test user by email, accept from that account, confirm both users now show each other in `GET /partners`; test the referral deep-link flow end-to-end against `InviteRegisterScreen`.

---

## PHASE 6: Analytics

1. `services/analytics/analytics.service.ts` — aggregation pipelines for summary/weekly/monthly/transport-mix, built directly against real trip data from Phase 4 (don't fabricate — query real documents)
2. Wire endpoints, verify numbers match what you'd expect from the test trips you created earlier

---

## PHASE 7: Groups

1. `models/group/Group.model.ts`
2. `services/group/group.service.ts` — create, add/remove member, share-location toggle (depends on Partners existing — build last for a reason)
3. Wire + verify with two test accounts already partnered from Phase 5

---

## PHASE 8: Real-time Location Sharing (Fargate)

**Do this locally first, as a plain Node process — no Docker, no AWS yet.**

1. `fargate/src/server.ts` — Socket.IO server, JWT auth on connection (same `JWT_SECRET` as the REST API)
2. Implement events one at a time: `track:location` → `partner:location` broadcast, then `share:start`/`share:stop`, then group events
3. Location cache + sharing sessions in Upstash Redis (per Instruction 5)
4. **Verify locally**: two terminal clients (or a simple test HTML page with the Socket.IO client) connect, one shares location, the other receives `partner:location` events in real time

Only after this works locally:

5. Write `fargate/Dockerfile`, build and run the image locally (`docker run`), confirm it behaves identically containerized
6. Push image to ECR
7. Deploy to ECS Fargate (1 task), ALB in front with WebSocket support
8. **Verify against the deployed URL**, not just locally, before wiring the RN app's `socket.io-client` to it

---

## PHASE 9: Background Jobs

Build one queue at a time, in this priority order (matches what's already UI-wired in the app):

1. **Export queue** — GPX/PDF generation (your `TripDetailScreen` already has UI placeholders waiting for this)
2. **Notification queue** — FCM push (needed once partner requests/sharing are live)
3. **Analytics queue** — daily pre-aggregation (optimization, not urgent)

Each: SQS queue + DLQ created in AWS console or IaC → Lambda consumer written and tested locally with `serverless-offline` invoking the handler directly → deployed → tested by actually sending a message and confirming the side effect (email received, file in S3, etc.)

---

## PHASE 10: Caching

Add Upstash caching **only to endpoints where you've actually observed latency** — don't cache everything preemptively. Good first candidates: analytics summary, trip list. Verify cache hit/miss behavior with logging before trusting it.

---

## PHASE 11: Hardening for Production

1. Re-run the full stub audit (`grep -rn "TODO\|implementation time"` across the whole repo) — confirm zero hits
2. Rate limiting fully wired (Upstash-backed, per Instruction 10) on all routes, stricter on auth
3. Centralized logging confirmed to log real errors everywhere (audit every `catch` block, not just the global handler)
4. Run `npm audit` / Snyk, fix high/critical findings
5. Write integration tests for auth, trips, partners (Jest + Supertest against a test Mongo instance) — target the coverage numbers from Instruction 13
6. Load test locally with `k6` or `Artillery` against a staging deploy, confirm p95 latency targets

---

## PHASE 12: Deployment

1. **Staging environment first, never deploy straight to prod**
2. Package REST API: `serverless-offline` locally → confirm identical behavior to `npm run dev` → deploy REST API to a staging Lambda via Serverless Framework
3. Move all secrets to AWS Secrets Manager / SSM — confirm the deployed Lambda reads them correctly (this is where the fake `.env` fallback problem could bite you again if any secret is missing — Zod validation will catch it loudly, which is the point)
4. Deploy the Fargate WebSocket service to staging (from Phase 8)
5. Point a staging build of the RN app at the staging API + WS URLs, run through every screen manually
6. Run the Phase 11 hardening checks again against staging specifically
7. Only once staging is fully verified: repeat the deploy to production with production secrets, production Atlas tier (upgrade from Serverless to Dedicated only if traffic projections justify it), production Fargate service
8. Smoke test production immediately after deploy: health check, register, login, one full trip cycle, one partner share cycle
9. Confirm monitoring/alerts (CloudWatch, Sentry) are receiving real data from the production deploy before considering it "live"

---

## The one thing to keep re-reading

At every phase boundary, ask: **"Did I actually run this and see it work, or does it just look right?"** Every bug we've found so far in this build passed a visual code review and failed the moment it was actually executed. That gap is the main risk in this project, more than any specific technical choice.