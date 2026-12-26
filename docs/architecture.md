# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep route components in `octofit-tracker/frontend/src/components`, use the shared `getJson` client in `src/api/client.ts`, and render four explicit states: loading, empty, success, and API error. Continue using React Router routes, Bootstrap classes, and accessible `role="status"`/`role="alert"` messaging.
- Logic tier decision: Keep Express route plumbing thin and implement validation, lookup, aggregation, and recommendation behavior in `octofitService.ts`. Return a deliberate `400` for malformed or missing activity/team input, `404` for unknown users or references, and only use the shared error middleware for unexpected failures.
- Data tier decision: Add required, type-correct Mongoose fields to the User, Team, Activity, and Workout schemas. Preserve existing application data during seeding, use stable demo keys and upserts, and reconcile demo membership when a seeded user changes teams.
- Activity tracking approach: Validate `userId` and `teamId` as Mongoose ObjectIds, confirm that both referenced documents exist, require a type and positive minutes, and reject malformed or missing input without attempting invalid casts. Create an activity with the submitted references and type, set `points` from tracked minutes using a one-to-one point policy, and set `occurredAt` to the creation time.
- Team management approach: Require team `name` and `mascot`, default `members` to an empty array, accept existing User ObjectIds as members, and preserve linked team membership in API responses. POST should return `400` when `name` is missing.
- Leaderboard approach: Aggregate `Activity.points` by team using Mongoose or a small in-memory collection pipeline, sum one row per team, sort descending by points, and assign a 1-based rank in the returned `{ teamName, totalPoints, rank }` entries.
- Workout suggestions approach: Find the User by decoded email; return `404` when no match exists. Prefer a workout whose `focus` matches the user's `fitnessGoal`, otherwise derive the most recent activity type and match it to a suitable workout focus. Add a short reason that references the matched goal or activity and order the most relevant suggestion first.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
- API command: `npm run test:api --prefix octofit-tracker/backend`
- Frontend command: `npm test --prefix octofit-tracker/frontend`
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
