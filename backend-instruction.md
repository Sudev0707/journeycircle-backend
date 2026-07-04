# JourneyCircle Backend — Cursor Build Instructions (Hybrid-Serverless, Corrected)

> **Architecture note before you paste this into Cursor:**
> This spec uses a **hybrid-serverless** model, not pure serverless. Three components cannot run inside AWS Lambda because Lambda is stateless and short-lived:
> - **Real-time WebSocket server** (Socket.IO needs a persistent process) → runs on a small **ECS Fargate** service
> - **Redis** (self-hosted Redis needs a persistent process) → replaced with **Upstash Redis** (serverless, HTTP/REST-based, works natively with Lambda)
> - **Background job workers** (BullMQ needs a persistent polling process) → replaced with **SQS + Lambda consumers**
>
> Everything else (auth, trips, partners, groups, analytics, exports) runs on **API Gateway + Lambda** as originally intended. This keeps ~90% of the system serverless while keeping the 10% that genuinely needs a persistent connection running efficiently and cheaply (~$10–15/month for the Fargate service).

---

## INSTRUCTION 1: PROJECT OVERVIEW & REQUIREMENTS

```
Build a Node.js + Express.js backend with TypeScript for a mobile travel-tracking
app called JourneyCircle, using a hybrid-serverless architecture:

- REST API: AWS Lambda + API Gateway (serverless-http wrapper around Express)
- Real-time WebSocket layer: Socket.IO running on AWS ECS Fargate (always-on,
  NOT inside Lambda — Lambda cannot hold persistent WebSocket connections)
- Cache / ephemeral state: Upstash Redis (serverless, REST-based, safe to call
  from Lambda without connection-pool exhaustion)
- Background jobs: AWS SQS + Lambda consumers (NOT BullMQ — BullMQ requires a
  long-running worker process, which defeats the serverless goal)
- Database: MongoDB Atlas (Serverless Instance tier during development/early
  production, upgrade to Dedicated M10+ only once traffic is predictable
  enough that a fixed-capacity cluster is cheaper)

Core Features:
1. User Authentication (Email/Password + Google/Apple OAuth) with Email OTP verification
2. Trip Tracking (Start/Pause/Stop with GPS waypoints)
3. Trip Management (CRUD with search, filter, sort, favorites)
4. Partner/Friend System (Add/accept/reject via email invitation or referral link)
5. Live Location Sharing (Real-time via Socket.IO on Fargate)
6. Groups (Create groups, add members, share location/trips)
7. Analytics Dashboard (Stats, charts, streaks, goals)
8. Trip Export (GPX/PDF generation)
9. Push Notifications (FCM)
10. Offline Sync Support (Local-first with sync on reconnect)

Performance Requirements:
- API Response Time: < 200ms (P95) under normal load
- Support: 10,000+ concurrent users per region
- Database Queries: < 50ms for simple queries, < 200ms for complex analytics
- WebSocket Messages: < 100ms latency for location updates
- Lambda: auto-scales 0 to N instances based on traffic
- Fargate WebSocket service: minimum 1 task always running (no cold start for
  active connections), auto-scale additional tasks based on connection count
- Cold Start (Lambda REST endpoints): < 500ms

Security Requirements:
- JWT-based authentication with refresh tokens (Access: 1 hour, Refresh: 30 days)
- Rate Limiting: 100 requests per minute per IP
- Input Validation: All user inputs validated with Zod
- NoSQL Injection Prevention: Use MongoDB driver sanitization
- XSS Protection: Helmet.js + sanitization
- CORS: Whitelist mobile app origins only
- Password Hashing: bcrypt (12 rounds minimum)
- JWT Secret: Minimum 32 characters, stored in environment variables
- Data Encryption: AES-256-GCM for sensitive data (if any)
```

---

## INSTRUCTION 2: DATABASE DESIGN (MongoDB — unchanged)

```
Design MongoDB schemas for the following collections. Use Mongoose ODM. Create
appropriate indexes for all query patterns. Target MongoDB Atlas Serverless
Instance for dev/early production.

Collection: users
- Store: email (unique, indexed), password_hash, display_name, avatar_url,
  is_verified, settings (daily_goal_km, weekly_goal_km, theme, units,
  background_tracking, push_notifications), stats (total_distance_km,
  total_trips, current_streak_days, best_streak_days), oauth_providers,
  created_at, updated_at

Collection: trips
- Store: user_id (indexed), title, description, transport_type (indexed),
  route (GeoJSON LineString), start_location (GeoJSON Point), end_location
  (GeoJSON Point), distance_km, duration_seconds, avg_speed_kmh, max_speed_kmh,
  calories_burned, weather (JSON), tags (indexed), notes, is_favorite,
  is_shared, shared_with (array), timeline (array), started_at (indexed),
  ended_at, created_at, updated_at
- Text Index: { title: "text", description: "text" }
- 2dsphere Index: route, start_location, end_location
- Compound Index: { user_id: 1, started_at: -1 }
- Compound Index: { user_id: 1, transport_type: 1 }
- Enable Mongoose schema validation: required fields, min/max values, enums

Collection: waypoints
- Store: trip_id (indexed), location (GeoJSON Point), altitude, speed_kmh,
  accuracy_m, timestamp (indexed)
- Compound Index: { trip_id: 1, timestamp: 1 }
- 2dsphere Index: location

Collection: partners
- Store: user_id (indexed), partner_id (indexed), status (pending/accepted/blocked),
  share_location, share_trips, share_activity, sharing_started_at,
  sharing_expires_at, last_shared_location (GeoJSON Point), last_shared_at,
  created_at, updated_at
- Unique Index: { user_id: 1, partner_id: 1 }

Collection: invitations
- Store: sender_id, recipient_email, invite_code (unique, indexed),
  referral_link, status (sent/opened/accepted/expired), message,
  expires_at (TTL: 7 days), sent_at, accepted_at, created_at
- TTL Index: { expires_at: 1 }
- Compound Index: { sender_id: 1, status: 1 }

Collection: groups
- Store: name, description, created_by, members (array of { user_id, role,
  joined_at }), is_active, created_at, updated_at
- Index: { "members.user_id": 1 }

Collection: notifications
- Store: user_id (indexed), type (partner_request/accepted/trip_shared/
  location_shared/achievement), title, body, data (JSON), is_read, read_at,
  created_at
- Compound Index: { user_id: 1, created_at: -1 }

Best practices:
- Use lean() for read operations when Mongoose document methods aren't needed
- Use projection (.select()) to return only required fields
- Use pagination (skip + limit, or cursor-based) for list endpoints
- Use bulkWrite() for batch operations (e.g., adding waypoints)
- Use $lookup sparingly; prefer denormalization for performance-critical queries
- Reuse the Mongoose connection across Lambda invocations (see Instruction 11)
```

---

## INSTRUCTION 3: API DESIGN & ROUTES (unchanged)

```
Design RESTful API endpoints following this pattern. Group routes by resource.
Implement proper HTTP status codes and consistent response format.

Response Format:
{
  success: boolean,
  message: string (optional),
  data: any (optional),
  error: string (optional),
  pagination: { page, limit, total, pages } (optional)
}

Authentication Routes:
- POST /api/v1/auth/register -> Register user, send OTP
- POST /api/v1/auth/verify-otp -> Verify email, activate account
- POST /api/v1/auth/resend-otp -> Resend OTP (cooldown: 60 seconds)
- POST /api/v1/auth/login -> Login, return JWT + refresh token
- POST /api/v1/auth/google -> Google OAuth login
- POST /api/v1/auth/apple -> Apple OAuth login
- POST /api/v1/auth/refresh -> Refresh JWT token
- POST /api/v1/auth/logout -> Blacklist JWT token
- POST /api/v1/auth/forgot-password -> Send password reset email
- POST /api/v1/auth/reset-password -> Reset password with token

User Routes (Protected):
- GET /api/v1/users/me -> Get current user profile
- PUT /api/v1/users/me -> Update profile
- PUT /api/v1/users/me/password -> Change password
- PUT /api/v1/users/me/settings -> Update settings
- GET /api/v1/users/me/stats -> Get user stats
- DELETE /api/v1/users/me -> Delete account (with confirmation)

Trip Routes (Protected):
- POST /api/v1/trips/start -> Start trip with transport_type
- POST /api/v1/trips/:id/waypoints -> Add waypoint (lat, lng, speed, altitude)
- PUT /api/v1/trips/:id/pause -> Pause trip
- PUT /api/v1/trips/:id/resume -> Resume trip
- PUT /api/v1/trips/:id/end -> End trip, calculate summary
- GET /api/v1/trips -> List trips (pagination, filters, sort, search, favorite)
- GET /api/v1/trips/:id -> Get trip details with waypoints
- PUT /api/v1/trips/:id -> Update trip (title, description, tags, notes)
- DELETE /api/v1/trips/:id -> Delete trip
- POST /api/v1/trips/:id/favorite -> Toggle favorite
- GET /api/v1/trips/export/gpx/:id -> Export GPX (stream as download)
- GET /api/v1/trips/export/pdf/:id -> Export PDF (stream as download)
- POST /api/v1/trips/:id/share/partner -> Share with partner
- POST /api/v1/trips/:id/share/group -> Share with group
- DELETE /api/v1/trips/:id/share/:shareId -> Remove sharing

Partner Routes (Protected):
- POST /api/v1/partners/invite -> Send email invitation
- GET /api/v1/partners/invitations -> Get pending invitations
- POST /api/v1/partners/accept/:id -> Accept partner request
- POST /api/v1/partners/reject/:id -> Reject partner request
- DELETE /api/v1/partners/:id -> Remove partner
- GET /api/v1/partners -> List partners (status: accepted/pending)
- GET /api/v1/partners/:id -> Get partner details with shared location (if active)
- PUT /api/v1/partners/:id/share -> Toggle location sharing
- GET /api/v1/partners/nearby -> Get partners within X km (requires lat/lng)

Group Routes (Protected):
- POST /api/v1/groups -> Create group
- DELETE /api/v1/groups/:id -> Delete group (only admin)
- PUT /api/v1/groups/:id -> Update group (only admin)
- GET /api/v1/groups -> List user's groups
- GET /api/v1/groups/:id -> Get group details with members
- POST /api/v1/groups/:id/members -> Add member (email/partner)
- DELETE /api/v1/groups/:id/members/:userId -> Remove member (only admin)
- POST /api/v1/groups/:id/share-location -> Share location with group
- POST /api/v1/groups/:id/stop-sharing -> Stop group location sharing

Analytics Routes (Protected):
- GET /api/v1/analytics/summary -> Today's stats + goal progress
- GET /api/v1/analytics/weekly -> Weekly chart data
- GET /api/v1/analytics/monthly -> Monthly trend data
- GET /api/v1/analytics/transport-mix -> Transport distribution
- GET /api/v1/analytics/achievements -> User achievements

Notification Routes (Protected):
- GET /api/v1/notifications -> Get notifications (paginated)
- PUT /api/v1/notifications/:id/read -> Mark as read
- PUT /api/v1/notifications/read-all -> Mark all as read
- DELETE /api/v1/notifications/:id -> Delete notification
```

---

## INSTRUCTION 4: AUTHENTICATION & SECURITY (Redis → Upstash)

```
Implement robust authentication and security middleware.

Authentication Implementation:
1. Use JWT with HS256 algorithm
2. Access Token: expires in 1 hour, stored in mobile app Keychain/Keystore
3. Refresh Token: expires in 30 days, stored in mobile secure storage
4. JWT payload: { sub: user_id, email, jti: unique_token_id }
5. Implement token blacklisting in UPSTASH REDIS (store jti until token
   expires) — use the Upstash REST SDK (@upstash/redis), not ioredis/node-redis,
   since Lambda functions should not hold persistent TCP connections to Redis
6. Implement refresh token rotation (issue new refresh token on each refresh)
7. Use bcrypt for password hashing (12 rounds)
8. Implement email OTP: 6-digit code, expires in 5 minutes, max 3 attempts
9. Store OTP in Upstash Redis with TTL (5 minutes)

Security Middleware:
1. helmet() - Set security headers
2. cors({ origin: whitelist, credentials: true })
3. express-rate-limit with Upstash Redis store (@upstash/ratelimit) — do NOT
   use an in-memory or ioredis-backed limiter, since Lambda instances don't
   share memory and may not sustain a Redis TCP connection
4. mongo-sanitize() - Prevent NoSQL injection
5. xss() - Sanitize user input
6. compression() - Gzip responses
7. express.json({ limit: '10mb' })
8. API Key validation for third-party integrations

Security Best Practices:
- JWT_SECRET: Minimum 32 characters, stored in AWS Secrets Manager
- CORS: Only allow mobile app origins (https://app.journeycircle.com, http://localhost:*)
- Rate Limiting: 100 requests/minute per IP (Upstash Redis-backed)
- Stricter rate limiting for auth routes: 5 requests/minute per IP
- Implement request validation with Zod for all user inputs
- Sanitize all database inputs to prevent injection
- Use HTTPS only in production
- Implement audit logging for sensitive operations (login, password change, account deletion)
- Use helmet contentSecurityPolicy for additional protection
```

---

## INSTRUCTION 5: REAL-TIME FEATURES (Socket.IO on Fargate — corrected)

```
Implement Socket.IO on a dedicated, always-on AWS ECS Fargate service — this
process must run OUTSIDE Lambda. Lambda functions terminate after each
invocation and cannot hold open WebSocket connections; attempting to run
Socket.IO inside a Lambda handler will silently drop connections.

Deployment target:
- ECS Fargate service, minimum 1 task, behind an Application Load Balancer
  configured for WebSocket support (sticky sessions / target group with
  idle timeout > 60s)
- Use the Redis adapter (@socket.io/redis-adapter) pointed at Upstash Redis
  (Upstash supports the Redis protocol for pub/sub, not just REST) so multiple
  Fargate tasks can broadcast to each other when scaled beyond 1 task
- This service talks to the same MongoDB Atlas cluster as the Lambda API for
  persisting trips/locations when needed

Socket.IO Setup:
1. Server: Socket.IO with Redis (Upstash) pub/sub adapter
2. Authentication: JWT token validation on connection (same JWT_SECRET as REST API)
3. Rooms: Each user joins their private room (user:{userId})
4. Partner sharing rooms: partner:{userId}:{partnerId}
5. Group rooms: group:{groupId}

WebSocket Events:

Client → Server:
- track:start -> Start tracking, create session
- track:location -> Send live location { lat, lng, speed, accuracy, timestamp }
- track:pause -> Pause tracking
- track:resume -> Resume tracking
- track:stop -> Stop tracking, save trip (writes final trip via internal call
  to the REST API / directly to MongoDB)
- share:start -> Start location sharing { partnerId, duration (seconds) }
- share:stop -> Stop location sharing { partnerId }
- share:group -> Share location with group { groupId, duration }
- share:group:stop -> Stop group sharing { groupId }
- location:request -> Request partner's current location { partnerId }

Server → Client:
- track:ack -> Acknowledge location received
- partner:location -> Partner's live location { userId, location, speed, timestamp }
- partner:started -> Partner started sharing location { userId }
- partner:stopped -> Partner stopped sharing location { userId }
- group:location -> Group member's location { userId, location, speed, timestamp }
- trip:shared -> Trip shared with you { tripId, userId }
- notification:push -> Push notification { title, body, data }

Location Cache (Upstash Redis):
- Store active user locations with TTL: 30 seconds
- Key: location:{userId}
- Value: { lat, lng, speed, accuracy, timestamp }
- Update on every track:location event

Sharing Session Management (Upstash Redis):
- Store active shares with TTL (duration)
- Key: share:{userId}:{partnerId}
- Value: { started_at, expires_at }
- Broadcast location to all partners in active shares
- Expired shares clean up automatically via Redis TTL

WebSocket Scaling:
- Redis pub/sub (Upstash) for cross-task communication between Fargate tasks
- ALB configured for WebSocket passthrough (not HTTP-only)
- Client implements reconnection logic with exponential backoff
```

---

## INSTRUCTION 6: DATABASE OPTIMIZATION (unchanged, Atlas Serverless-aware)

```
Implement all database optimizations for MongoDB Atlas.

Indexing Strategy:
1. Create all required indexes via a migration script run once at deploy time
   (not on every Lambda cold start)
2. Analyze query patterns and create compound indexes
3. Use explain() to verify index usage in development
4. Implement TTL indexes for expired data (OTP-adjacent collections, if any
   live in Mongo rather than Redis)

Query Optimization:
1. Use lean() for read-only operations
2. Use select() to only return required fields
3. Implement pagination: limit + skip, or cursor-based for large datasets
4. Use aggregation pipeline for analytics queries
5. Use bulkWrite() for batch inserts (waypoints)
6. Use findOneAndUpdate with upsert for atomic operations
7. Use $in with array of IDs instead of multiple queries
8. Reuse the Mongoose connection across Lambda invocations — initialize the
   connection outside the handler function so it persists across warm starts;
   Atlas Serverless bills per operation, so avoid reconnecting on every call

Data Consistency:
1. Use Mongoose pre-save middleware for validation/transformation
2. Use Mongoose pre-remove middleware for cascading deletes (e.g., delete
   waypoints when a trip is deleted)
3. Use MongoDB transactions for multi-collection operations where needed

Write/Read Optimization:
1. writeConcern: { w: 1, j: true } for critical data (users, partners)
2. writeConcern: { w: 1, j: false } for non-critical data (waypoints)
3. readPreference: 'secondaryPreferred' for analytics queries (once on a
   Dedicated cluster with replicas — not applicable on Serverless tier)

Geospatial Optimization:
1. 2dsphere indexes for all location fields
2. $geoWithin and $near for spatial queries
3. $geoNear with aggregation for distance calculations
4. Store coordinates as [longitude, latitude] (GeoJSON standard)

Analytics Optimization:
1. Pre-aggregate daily analytics into a separate collection via a scheduled
   Lambda (EventBridge cron), not a long-running cron job
2. Use $match, $group, $project, $sort, $bucket, $facet as needed
3. Cache analytics results in Upstash Redis with TTL: 1 hour
```

---

## INSTRUCTION 7: CACHING STRATEGY (Upstash Redis)

```
Implement Upstash Redis caching (cache-aside pattern) to reduce database load.
Use the @upstash/redis REST client everywhere — it is HTTP-based, so it works
safely from Lambda without connection pool exhaustion or leaked TCP sockets
across invocations.

Cache Strategy:
1. Check Redis cache first
2. On cache miss, query MongoDB
3. Store result in Redis with appropriate TTL
4. Invalidate cache on write operations

Cache TTLs:
- User Profile: 5 minutes (invalidate on update)
- Trip List: 2 minutes (invalidate on new trip)
- Trip Details: 10 minutes (invalidate on update)
- Analytics: 1 hour (invalidate on new trip / end of day)
- User Stats: 15 minutes (invalidate on trip end)
- OTP Codes: 5 minutes (fixed)
- Active Location Cache: 30 seconds (real-time, written by Fargate service)
- Sharing Sessions: up to 8 hours (TTL matches sharing duration)

Cache Invalidation:
- Invalidate user cache on profile update
- Invalidate trip caches on trip creation/update/deletion
- Invalidate analytics cache on trip end
- Use key prefixes (e.g., user:123, trips:user:123:page:1)

Write-Through Caching:
- Update cache when writing to database
- Cache trip summary when trip is ended
- Cache user stats when trip is ended

Redis Data Structures (Upstash supports all standard Redis types over REST):
- String: user:{userId}, trip:{tripId}, otp:{email}
- Hash: analytics:{userId}:week, sharing:{userId}:{partnerId}
- Set: active_shares:{userId}
- Sorted Set: leaderboard:{period} (future)
- Pub/Sub (Redis protocol, not REST): used only by the Fargate Socket.IO
  service for cross-task broadcast — Lambda functions should never need Redis
  pub/sub, only the REST get/set/incr operations
```

---

## INSTRUCTION 8: BACKGROUND JOBS & QUEUES (SQS + Lambda — corrected)

```
Replace BullMQ with AWS SQS + Lambda consumers. BullMQ requires a persistent
worker process polling Redis, which is not compatible with a serverless
deployment. SQS + Lambda is the AWS-native serverless equivalent: SQS holds
messages, and Lambda is triggered automatically per message (or batch),
scaling to zero when idle.

Queues (each is a standalone SQS queue with its own Lambda consumer):
1. email-queue -> emailWorker Lambda (OTP, invitations, welcome emails)
2. notification-queue -> notificationWorker Lambda (push notifications via FCM)
3. analytics-queue -> analyticsWorker Lambda (stats, streaks, achievements)
4. export-queue -> exportWorker Lambda (GPX/PDF generation)

Each queue must have a matching Dead-Letter Queue (DLQ):
- email-dlq, notification-dlq, analytics-dlq, export-dlq
- Redrive policy: max 3 receives before moving to DLQ
- CloudWatch alarm on DLQ message count > 0

Job Implementation:
- API Lambda sends a message to the relevant SQS queue immediately
  (non-blocking) instead of calling a worker function directly
- SQS triggers the consumer Lambda automatically (event source mapping)
- Lambda consumer processes the message and deletes it from the queue on
  success; on failure, SQS's built-in visibility timeout + redrive handles
  retry with backoff — no custom retry logic needed
- For jobs that take longer than the API Gateway timeout (e.g., PDF export),
  the export worker writes the finished file to S3 and the client polls a
  status endpoint or receives a push notification when ready

Consumer Lambda Configuration:
- Batch size: 5-10 messages per invocation (tune per queue)
- Reserved concurrency: cap per queue to protect downstream services
  (e.g., cap notificationWorker concurrency to avoid overwhelming FCM)
- Timeout: 60 seconds for email/notification workers, 300 seconds for export worker
- Visibility timeout: set to 6x the Lambda timeout per AWS best practice

Job Examples (same logic as before, now triggered via SQS message body):
- sendEmail({ to, subject, html, template })
- sendPushNotification({ userId, title, body, data })
- calculateUserStreak(userId)
- generateTripExport({ tripId, format, userId })
- syncOfflineTrips({ userId, offlineTrips })

Monitoring:
- CloudWatch metrics per queue: ApproximateNumberOfMessagesVisible, age of
  oldest message, DLQ message count
- Alert if any queue has messages older than 5 minutes (indicates a stuck
  consumer) or any DLQ receives a message
```

---

## INSTRUCTION 9: ERROR HANDLING & LOGGING (unchanged)

```
Implement centralized error handling and structured logging.

Error Handling:
1. Custom error classes: AppError, ValidationError, AuthError, NotFoundError
2. Global error handler middleware
3. Async wrapper to avoid try-catch repetition
4. Proper HTTP status codes for all error types
5. Production vs Development error responses (no stack traces in production)

Error Types:
- 400: ValidationError (Zod validation failed)
- 401: AuthError (Invalid/expired/missing token)
- 403: ForbiddenError (Insufficient permissions)
- 404: NotFoundError
- 409: ConflictError (Duplicate email, already partner)
- 429: TooManyRequestsError
- 500: InternalError

Logging Implementation:
1. Winston for structured logging
2. Log levels: error, warn, info, debug, verbose
3. JSON format for production (CloudWatch Logs ready)
4. Include request ID for tracing (UUID per request)
5. Include userId, IP, userAgent in logs
6. Log all API requests (method, path, status, duration)
7. Log all Socket.IO events (connection, disconnection, events) from the
   Fargate service separately, tagged with a distinct log group

Sensitive Data Protection:
- Never log passwords, tokens, or OTPs
- Mask email in logs (user***@domain.com)
- Sanitize request body before logging

Alerts:
- Error rate > 1% -> Slack/Email
- 500 errors -> immediate notification
- Slow queries (> 500ms) -> warning log
- SQS queue backlog / DLQ messages -> alert
```

---

## INSTRUCTION 10: RATE LIMITING & DOS PROTECTION (Upstash-backed)

```
Implement rate limiting using @upstash/ratelimit (built specifically for
serverless/edge environments, backed by Upstash Redis over REST).

Rate Limiting Configuration:
- Default: 100 requests per minute per IP
- Auth routes (login, register, verify-otp): 5 requests per minute per IP
- OTP resend: 3 requests per hour per email
- Trip creation: 10 trips per minute per user
- Partner invitations: 10 invitations per hour per user
- Analytics endpoints: 30 requests per minute per user
- Public endpoints (health, status): unlimited

Rate Limit Response:
- Status: 429 Too Many Requests
- Headers: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset
- Body: { success: false, error: 'Too many requests, please try again later' }

DDoS Protection:
1. AWS WAF attached to API Gateway (rate-based rules, IP reputation lists)
2. AWS Shield Standard (automatic on API Gateway/CloudFront, free)
3. IP whitelisting for admin endpoints
4. API key required for third-party integrations
5. Reject malformed requests early (Zod validation before business logic)
6. Request size limits (body: 10MB, query params: 10KB)

User-Level Rate Limiting:
- 1000 API calls per hour per user
- 100 WebSocket messages per minute per user (enforced in the Fargate
  Socket.IO service, not the REST API)
- 50 trip creations per hour per user
```

---

## INSTRUCTION 11: SERVERLESS DEPLOYMENT (AWS Lambda + Fargate — corrected)

```
Configure the application for hybrid-serverless deployment: REST API on
Lambda, WebSocket layer on Fargate.

--- REST API (Lambda) ---

AWS Lambda Configuration:
1. Runtime: Node.js 20.x
2. Memory: 512 MB - 1024 MB
3. Timeout: 30 seconds
4. Ephemeral storage: 512 MB (raise to 10GB temporarily if generating large
   exports directly in the export worker Lambda)
5. Reserved/concurrent executions: tune per function; do not leave the API
   function unbounded if it shares an account concurrency limit with workers

Serverless Framework Setup:
- serverless.yml defines: api (main REST handler), auth-authorizer (optional
  custom JWT authorizer), emailWorker, notificationWorker, analyticsWorker,
  exportWorker (all SQS-triggered per Instruction 8)
- Environment variables sourced from AWS SSM Parameter Store / Secrets Manager
- Lambda layers for shared dependencies (mongoose, aws-sdk clients, zod)

API Gateway Integration:
- HTTP API (cheaper and lower-latency than REST API for this use case)
- CORS enabled
- Access logs + execution logs enabled
- Custom domain with ACM certificate

Cold Start Optimization:
1. Provisioned concurrency (10-20%) on the main api function only
2. Trim dependencies; avoid bundling unused SDKs per function
3. Use serverless-http to wrap Express without re-initializing per request
4. Initialize the Mongoose connection and the Upstash Redis client OUTSIDE
   the handler so they're reused across warm invocations
5. Target cold start < 500ms

Environment Variables:
- Non-sensitive: Lambda environment variables
- Sensitive (JWT_SECRET, MONGODB_URI, UPSTASH_REDIS_REST_TOKEN, API keys):
  AWS Secrets Manager, loaded once at cold start
- No VPC required for the API Lambda (MongoDB Atlas and Upstash are both
  reachable over the public internet with TLS — adding a VPC here only adds
  NAT Gateway cost and cold-start latency for no benefit)

--- WebSocket Layer (Fargate) ---

ECS Fargate Configuration:
1. Task definition: Node.js Socket.IO server, 0.5 vCPU / 1GB memory to start
2. Service: minimum 1 task, auto-scale on active connection count or CPU
3. Application Load Balancer in front, configured for WebSocket (long idle
   timeout, no HTTP-only assumptions)
4. Task reads the same JWT_SECRET and MONGODB_URI from Secrets Manager
5. Task connects to Upstash Redis over the Redis protocol (for the Socket.IO
   Redis adapter — this is the one place a persistent Redis connection is
   appropriate, since the Fargate task itself is already long-running)

Monitoring:
- CloudWatch Lambda Insights for the API and worker functions
- CloudWatch Container Insights for the Fargate service
- Alarms: Lambda errors/throttles/duration, Fargate CPU/memory/task count,
  ALB target health for the WebSocket service
- X-Ray for distributed tracing across API Gateway -> Lambda -> MongoDB (optional)
```

---

## INSTRUCTION 12: PERFORMANCE OPTIMIZATION (unchanged)

```
Implement optimizations for sub-200ms API responses.

API Optimization:
1. Response compression (gzip/brotli)
2. API caching with Upstash Redis (GET endpoints only)
3. Pagination for all list endpoints (limit: 20, max: 100)
4. Fields parameter so clients can request only needed fields
5. WebSocket (Fargate) for real-time instead of polling

Database Optimization:
1. Reuse Mongoose connection across warm Lambda invocations
2. Projection for minimal data transfer
3. lean() for read-only queries
4. Aggregation pipeline for complex queries
5. Index all query fields
6. Bulk operations for waypoint insertion
7. Cursor-based pagination for large datasets

Code Optimization:
1. async/await for non-blocking I/O
2. Promise.all for parallel operations
3. Singleton pattern for DB/Redis clients (module-level, outside handler)
4. Avoid blocking operations in the event loop
5. Circuit breaker for external service calls (SendGrid, FCM)

WebSocket Optimization (Fargate service):
1. Limit message frequency (1 location update per 2 seconds)
2. Batch updates for multiple partners
3. Compression for WebSocket messages
4. Throttle location updates client-side and server-side

Payload Optimization:
1. Gzip compression for API responses
2. Minimal data for list endpoints (projection)
3. Delta compression for location updates where practical
4. Pagination for trip list (20 per page)

Optimization Monitoring:
1. CloudWatch / Datadog APM
2. Monitor p95 latency per endpoint
3. Alert on endpoints exceeding 500ms
4. MongoDB Atlas Performance Advisor for query tuning
```

---

## INSTRUCTION 13: TESTING STRATEGY (unchanged)

```
Implement comprehensive testing.

1. Unit Tests (Jest): services, utils, validators — mock DB/Redis/SQS/APIs,
   target > 80% coverage
2. Integration Tests (Supertest): API endpoints against a test MongoDB and
   a test Upstash Redis instance (or local Redis for CI), target > 70%
3. Contract Tests: response format matches OpenAPI spec
4. Performance Tests (Artillery/k6): 100 concurrent users, 1000 req/s target,
   include a WebSocket load test against the Fargate service directly
5. Security Tests: OWASP Top 10 checks
6. E2E Tests: registration -> verification -> first trip -> share with partner;
   login -> track -> end trip -> export GPX; partner invite -> accept -> share location

Test Environment:
- MongoDB Memory Server for unit tests
- Local Redis (redis-server) or Upstash dev database for integration tests
- LocalStack or a dedicated test SQS queue for background job tests
- Mock external services (SendGrid, FCM, Google Maps)

CI/CD:
- Unit tests on every PR
- Integration tests on PR to develop/staging
- E2E tests on PR to main
- Coverage threshold: 80%, fail build on test failure
```

---

## INSTRUCTION 14: MONITORING & OBSERVABILITY (updated for hybrid stack)

```
Monitoring Stack:
1. Application Metrics: CloudWatch (or Datadog/New Relic)
2. Error Tracking: Sentry
3. Database Monitoring: MongoDB Atlas Performance Advisor
4. Log Aggregation: CloudWatch Logs
5. APM: AWS X-Ray

Key Metrics:
- Lambda API: request count, error rate, latency (p50/p95/p99), throttles
- Fargate WebSocket: active connections, messages/sec, task CPU/memory, ALB
  target health
- Database: connection count, query time, ops/sec (Atlas Serverless RPU usage)
- Upstash Redis: request count, latency, memory
- SQS: queue depth, oldest message age, DLQ message count
- Business: DAU, trips created, new registrations, active shares

Alerts:
- Error rate > 1% -> Slack
- 5xx errors > 5/min -> PagerDuty
- API p95 latency > 1s -> Slack
- Fargate task count drops to 0 unexpectedly -> PagerDuty (WebSocket outage)
- SQS DLQ message count > 0 -> Slack
- Atlas RPU usage approaching plan limit -> Slack

Dashboards:
1. API Performance (Lambda/API Gateway)
2. WebSocket Health (Fargate/ALB)
3. Database Performance (Atlas)
4. Queue Health (SQS)
5. Business Health (custom)
```

---

## INSTRUCTION 15: SECURITY BEST PRACTICES (unchanged, still applies)

```
Authentication & Authorization:
- JWT (1hr access / 30-day refresh), rotation, blacklisting in Upstash Redis
- bcrypt (12 rounds), Email OTP (5 min expiry, max 3 attempts)
- OAuth2.0 with Google/Apple official SDKs
- Role-based access control (admin, user)

API Security:
- HTTPS only, API Gateway rate limiting, CORS whitelist, Helmet.js
- Zod input validation, mongo-sanitize, XSS sanitization
- Request size limits (10MB body), request timeout (30s)

Data Security:
- MongoDB Atlas encryption at rest, TLS 1.3 in transit
- No passwords/tokens/PII in logs
- Secrets in AWS Secrets Manager, never in code or .env committed to git
- GDPR: data retention, deletion, and export support

Application Security:
- npm audit / Snyk dependency scanning, Dependabot
- Security headers (X-Content-Type-Options, X-Frame-Options)
- Audit logging for sensitive operations

Cloud Security:
- IAM least privilege per Lambda function and Fargate task
- No hard-coded credentials
- AWS KMS for encryption keys, CloudTrail enabled

Mobile Security:
- Tokens in Keychain/Keystore (not AsyncStorage)
- JWT via Authorization header
- wss:// (TLS) for WebSocket connections to the Fargate ALB

Incident Response:
- Security incident response plan, breach notification procedure
- Regular security audits, pen testing before major releases
```

---

## INSTRUCTION 16: SCALABILITY STRATEGY (updated for hybrid stack)

```
Horizontal Scaling:
1. Compute (REST): Lambda auto-scales concurrency automatically
2. Compute (WebSocket): Fargate service auto-scales task count on connection
   count / CPU via Application Auto Scaling
3. Database: MongoDB Atlas auto-scaling (Serverless tier scales automatically;
   Dedicated tier scales via cluster tier + sharding once traffic is predictable)
4. Cache: Upstash Redis scales automatically (serverless, no capacity planning)
5. Queue: SQS scales automatically; add concurrency/reserved concurrency to
   consumer Lambdas as backlog grows

Database Sharding (only relevant once on a Dedicated Atlas cluster):
- Shard key: user_id (hash-based)
- Monitor shard sizes and rebalance as needed

WebSocket Scaling:
- Add Fargate tasks behind the ALB as connection count grows
- Redis (Upstash) pub/sub keeps all tasks in sync
- Monitor per-task connection count and CPU to tune scaling thresholds

Queue Scaling:
- SQS + Lambda scales natively with backlog; tune reserved concurrency per
  consumer to protect downstream services (e.g., FCM, SendGrid rate limits)

Cost Optimization at Scale:
- Lambda: use ARM (Graviton2) runtimes where possible for ~20% cost savings
- Fargate: right-size CPU/memory, use Fargate Spot for non-critical scaling
- Atlas: move from Serverless to Dedicated once cost crossover point is hit
  (Serverless is cheaper at low/spiky traffic, Dedicated cheaper at high
  sustained traffic — recalculate quarterly)
- Optimize queries to reduce Atlas RPU / IOPS consumption

Capacity Planning:
- Monitor growth patterns and projections
- Load test quarterly, plan 2x capacity headroom for seasonal spikes
- Document scaling runbooks
```

---

## INSTRUCTION 17: ENVIRONMENT VARIABLES (updated)

```
# Application
NODE_ENV=development|staging|production
APP_NAME=JourneyCircle
APP_VERSION=1.0.0
API_BASE_URL=https://api.journeycircle.com
WS_BASE_URL=wss://ws.journeycircle.com

# JWT
JWT_SECRET=min-32-character-secret-key
JWT_EXPIRES_IN=3600
JWT_REFRESH_EXPIRES_IN=2592000
JWT_ISSUER=journeycircle-api
JWT_AUDIENCE=journeycircle-app

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
MONGODB_DATABASE=journeycircle

# Upstash Redis (REST client — used by Lambda)
UPSTASH_REDIS_REST_URL=https://xxxxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxxxxxxxxxxxxxxxxxxx

# Upstash Redis (Redis-protocol connection string — used ONLY by the Fargate
# Socket.IO service for the pub/sub adapter)
UPSTASH_REDIS_URL=rediss://default:password@xxxxx.upstash.io:6379

# AWS
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=AKIAXXXXXXXXXXXXXX
AWS_SECRET_ACCESS_KEY=XXXXXXXXXXXXXXXXXXXXXXXX

# SQS Queue URLs
SQS_EMAIL_QUEUE_URL=https://sqs.ap-south-1.amazonaws.com/xxxx/email-queue
SQS_NOTIFICATION_QUEUE_URL=https://sqs.ap-south-1.amazonaws.com/xxxx/notification-queue
SQS_ANALYTICS_QUEUE_URL=https://sqs.ap-south-1.amazonaws.com/xxxx/analytics-queue
SQS_EXPORT_QUEUE_URL=https://sqs.ap-south-1.amazonaws.com/xxxx/export-queue

# S3 (exports, avatars)
S3_BUCKET_NAME=journeycircle-uploads
S3_EXPORTS_PREFIX=exports/

# SendGrid (Email)
SENDGRID_API_KEY=SG.xxxxxx.xxxxxxxxxx
SENDGRID_FROM_EMAIL=noreply@journeycircle.com
SENDGRID_OTP_TEMPLATE_ID=otp-template-id
SENDGRID_INVITE_TEMPLATE_ID=invite-template-id
SENDGRID_WELCOME_TEMPLATE_ID=welcome-template-id

# Firebase (Push Notifications)
FIREBASE_PROJECT_ID=journeycircle-xxxxx
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@journeycircle.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Google OAuth
GOOGLE_CLIENT_ID=xxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

# Apple OAuth
APPLE_CLIENT_ID=com.journeycircle.app
APPLE_TEAM_ID=xxxxxxxxxx
APPLE_KEY_ID=xxxxxxxxxx
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Google Maps
GOOGLE_MAPS_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXX

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGINS=https://app.journeycircle.com,http://localhost:3000,http://localhost:8081

# Logging
LOG_LEVEL=info
LOG_FORMAT=json
SENTRY_DSN=https://xxxxxxxxxxxxxxxxxxxxxxxxx@o12345.ingest.sentry.io/1234567

# Security
BCRYPT_ROUNDS=12
OTP_EXPIRY_SECONDS=300
OTP_MAX_ATTEMPTS=3
PASSWORD_MIN_LENGTH=8

# Feature Flags
ENABLE_OFFLINE_SYNC=true
ENABLE_EXPORT_GPX=true
ENABLE_EXPORT_PDF=true
ENABLE_GROUPS=true
ENABLE_ANALYTICS=true

# AWS Lambda
LAMBDA_MEMORY_SIZE=512
LAMBDA_TIMEOUT=30

# Fargate WebSocket Service
FARGATE_TASK_CPU=512
FARGATE_TASK_MEMORY=1024
FARGATE_MIN_TASKS=1
FARGATE_MAX_TASKS=10
```

---

## INSTRUCTION 18: PRODUCTION READINESS CHECKLIST (updated)

```
Pre-Deployment:
[ ] All secrets in AWS Secrets Manager / SSM Parameter Store
[ ] MongoDB Atlas Serverless instance provisioned (upgrade to Dedicated M10+
    only once sustained-traffic cost analysis favors it)
[ ] Upstash Redis database provisioned (separate REST token for Lambda,
    separate Redis-protocol URL for the Fargate pub/sub adapter)
[ ] SQS queues + DLQs created for email, notification, analytics, export
[ ] ECS Fargate service deployed with ALB configured for WebSocket support
[ ] Rate limiting configured (Upstash-backed, appropriate limits)
[ ] CORS origins set to production URLs only
[ ] SSL/TLS configured (HTTPS + WSS only)
[ ] Database indexes created via migration script
[ ] Database backups enabled (Atlas point-in-time recovery)
[ ] Health check endpoints implemented (/health for API, /health for Fargate)
[ ] Logging configured with appropriate log levels
[ ] Monitoring dashboards created (CloudWatch: Lambda, Fargate, SQS, Atlas)
[ ] Alerts configured (Slack/PagerDuty)
[ ] Error tracking set up (Sentry)

Security:
[ ] JWT secrets in Secrets Manager, not .env
[ ] IAM roles configured with least privilege (separate roles for API Lambda,
    worker Lambdas, and Fargate task)
[ ] Security headers configured (Helmet)
[ ] Rate limiting enabled
[ ] Input validation enabled (Zod)
[ ] NoSQL injection / XSS prevention enabled
[ ] CORS properly configured
[ ] Security scanning passed (Snyk)
[ ] OWASP Top 10 checks passed
[ ] GDPR compliance reviewed

Performance:
[ ] Load testing passed (1000 concurrent users, REST + WebSocket)
[ ] Latency: p95 < 200ms for API endpoints
[ ] Fargate WebSocket latency < 100ms for location updates
[ ] Database query performance reviewed (Atlas Performance Advisor)
[ ] Upstash cache hit ratio > 80%
[ ] Lambda cold start < 500ms on the main API function
[ ] Error rate < 0.1%

Scalability:
[ ] Lambda concurrency limits reviewed
[ ] Fargate auto-scaling policy configured and tested
[ ] SQS consumer concurrency tuned per queue
[ ] Atlas Serverless RPU limits understood; upgrade path to Dedicated documented

Documentation:
[ ] API documentation updated (Swagger/OpenAPI)
[ ] Architecture diagram updated (showing Lambda + Fargate + Atlas + Upstash + SQS)
[ ] Deployment guide updated for both Lambda and Fargate deploy paths
[ ] Runbooks created for common issues (Fargate task crash, DLQ backlog, etc.)
[ ] Disaster recovery plan tested

Post-Deployment Smoke Tests:
[ ] Health check endpoints returning 200 (API and Fargate)
[ ] Registration, login, OTP delivery working
[ ] Trip tracking (start/pause/stop) working
[ ] WebSocket connection + live location update working end-to-end
[ ] Partner system + location sharing working
[ ] Push notifications working
[ ] Analytics dashboard working
[ ] GPX/PDF export working (via SQS export worker)
[ ] Monitoring dashboards showing live data
[ ] Alerts tested (trigger manually)
[ ] Backup and restore tested

Before Marketing/Launch:
[ ] Load testing completed with projected user count
[ ] Fargate scaling tested under simulated WebSocket load
[ ] Security audit completed
[ ] GDPR/Privacy compliance verified
[ ] Terms of Service / Privacy Policy updated
[ ] App Store / Play Store guidelines verified
```