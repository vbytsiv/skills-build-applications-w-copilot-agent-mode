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

- Presentation tier decision: Keep page components focused on presentation and use the shared API client for relative `/api` requests. Each data-driven page will expose loading, meaningful empty, and accessible error states.
- Logic tier decision: Keep HTTP handling and request validation in the Express routes, and put reusable application behavior in the service layer. Return deliberate 4xx responses for invalid or missing resources; do not let malformed IDs or validation errors surface as 500 responses.
- Data tier decision: Use the existing Mongoose models as the persistence and validation boundary, with references between users, teams, and activities. Keep representative, repeatable seed data in the seed script; use `mongodb-memory-server` for isolated data tests.
- Activity tracking approach: Validate `userId`, `teamId`, activity type, and minutes before creating an activity. Confirm referenced user and team exist, then persist their references, the submitted activity details, computed points, and an occurrence date.
- Team management approach: Create and list teams through the service using the existing Team model. Require a name, preserve the submitted name and mascot, and expose members consistently.
- Leaderboard approach: Sum persisted activity points by team, sort totals descending, and assign ranks starting at 1. Return the team name and total points for each entry.
- Workout suggestions approach: Find the user by email and use their goal and recent activity pattern to select a relevant suggestion. Include an explanatory reason; return a deliberate 4xx response if no user matches.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — checks required model fields and validation, plus representative seed data and seed idempotency. Assertion failures indicate a model or seed contract mismatch. If `mongodb-memory-server` cannot launch `mongod` (for example, Windows `spawn EBUSY`), resolve that local binary/process issue and rerun before treating the seed behavior as failed.
- API command: `npm run test:api --prefix octofit-tracker/backend` — checks activity and team request validation/creation, leaderboard aggregation and ordering, and personalized workout suggestions. Failures indicate route/service behavior or response shape does not meet the API contract.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — checks API-backed page rendering and loading, empty, and accessible error states. Failures indicate a presentation, API-client integration, or accessibility contract mismatch.
- Browser smoke tests: install both packages with `npm ci --prefix octofit-tracker/backend` and `npm ci --prefix octofit-tracker/frontend`, then run `npx --prefix octofit-tracker/frontend playwright install chromium` and `npm run test:e2e --prefix octofit-tracker/frontend`. Start MongoDB on port `27017` first and set `MONGODB_URI=mongodb://localhost:27017/octofit_e2e` in the shell to use a clean, dedicated database. Playwright starts the API and frontend on ports `8000` and `5173`, reusing running servers outside CI; any reused API must use the same MongoDB URI. Global setup runs the existing seed script, which upserts demo records without clearing other data, so extra records can affect the expected member counts and leaderboard. The seeded leaderboard currently has Octocats (40 points) ahead of Robocats (25 points).
- Browser coverage is display-only for teams and workouts: there is no team creation UI or user selector for workout suggestions yet.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — TypeScript type-checks the backend; failures indicate compile-time errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — type-checks and bundles the frontend; failures indicate compile-time or production-bundling errors.
