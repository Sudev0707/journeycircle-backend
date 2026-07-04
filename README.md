# JourneyCircle Backend

Node.js + Express + TypeScript API for the JourneyCircle. The system uses a **hybrid-serverless** architecture: REST and background workers on AWS Lambda, real-time features on ECS Fargate.

## Architecture

| Component | Technology | Purpose |
|-----------|------------|---------|
| REST API | Express on Lambda + API Gateway | Auth, trips, partners, groups, analytics |
| WebSocket | Socket.IO on ECS Fargate | Live location sharing |
| Database | MongoDB Atlas | Primary data store |
| Cache / rate limits | Upstash Redis | Ephemeral state, rate limiting |
| Background jobs | SQS + Lambda workers | Email, notifications, analytics, exports |
| Storage | S3 | Trip exports and uploads |

## Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- Upstash Redis (optional for local dev; defaults are provided)
- AWS credentials for deployment and optional SQS/S3 integration

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

Required variables include `JWT_SECRET`, `MONGODB_URI`, and `MONGODB_DATABASE`. See `src/config/env.ts` for the full list and defaults.

> `.env` is gitignored. Never commit secrets.

### 3. Prepare the database

```bash
npm run db:indexes
npm run db:seed        # optional
```

### 4. Run locally

REST API (default port `3000`):

```bash
npm run dev
```

WebSocket service (separate process):

```bash
npm run dev:ws
```

Health check: `GET http://localhost:3000/api/v1/health`

## API Routes

All routes are prefixed with `/api/v1`.

| Path | Description |
|------|-------------|
| `/health` | Service health check |
| `/auth` | Registration, login, OAuth, OTP |
| `/users` | User profile and settings |
| `/trips` | Trip CRUD, waypoints, export |
| `/partners` | Friends and invitations |
| `/groups` | Group management |
| `/analytics` | Stats and dashboards |
| `/notifications` | Push notification inbox |
| `/sync` | Offline sync |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start REST API with hot reload |
| `npm run dev:ws` | Start WebSocket server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled REST API |
| `npm start:ws` | Run compiled WebSocket server |
| `npm test` | Run unit and integration tests |
| `npm run test:integration` | Integration tests only |
| `npm run lint` | ESLint |
| `npm run db:indexes` | Create MongoDB indexes |
| `npm run db:seed` | Seed development data |
| `npm run deploy:api` | Deploy API and workers via Serverless |
| `npm run docker:ws` | Build Fargate WebSocket Docker image |

## Project Structure

```
src/
├── api/            # Routes, middleware, validators
├── config/         # Environment and app constants
├── controllers/    # Request handlers
├── services/       # Business logic
├── models/         # Mongoose schemas
├── infrastructure/ # MongoDB, Redis, S3, SQS, email, push
├── serverless/     # Lambda handlers
├── fargate/        # WebSocket server entry
├── workers/        # SQS job processors
└── lib/            # Shared utilities (logger, crypto, errors)
```

## Deployment

- **API & workers:** `npm run build` then `npm run deploy:api` (Serverless Framework, `ap-south-1` by default)
- **WebSocket:** `npm run docker:ws`, then deploy the image to ECS Fargate (`deploy/fargate/Dockerfile`)

## Testing

```bash
npm test
```

Integration tests expect a running MongoDB instance configured via `.env`.
