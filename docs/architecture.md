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

- Presentation tier decision: Keep route components focused on presentation and request state. Use the shared `getJson` client for relative `/api` requests, render a loading status while a request is pending, render meaningful empty states, and expose request failures with an accessible alert.
- Logic tier decision: Keep Express routes thin and delegate behavior to `octofitService`. Validate request data and references in the service, convert invalid input into deliberate 4xx errors, and preserve the existing JSON response shapes.
- Data tier decision: Define required Mongoose fields and references in the models. Keep seed data idempotent by updating the representative fixtures without deleting unrelated records.
- Activity tracking approach: Validate `userId`, `teamId`, `type`, and `minutes`; reject malformed or nonexistent references before creating a record. Store the submitted references, compute positive `points` from the activity minutes, and set `occurredAt` when the record is created.
- Team management approach: Require a team name and mascot, default `members` to an empty array, and accept existing user IDs as members. Return the created team and expose members in list responses.
- Leaderboard approach: Aggregate activity `points` by team, sort teams by total points descending, and assign a 1-based rank to each entry.
- Workout suggestions approach: Find the user by decoded email, use the user's fitness goal or recent activity focus as the preferred match, and return matching workout suggestions with a reason tied to that goal or activity. Return a deliberate 4xx when no user matches.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Current result: 4 failures and 1 pass.
  - Failure meaning: `User`, `Team`, `Activity`, or `Workout` schemas are missing required fields. The passing seed test confirms the existing seed/idempotency behavior.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Current result: 4 failures.
  - Failure meaning: activity/team creation is still returning the placeholder `501`, leaderboard data is empty, and workout suggestions lack the required explanatory reason.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Current result: 15 failures.
  - Failure meaning: route components still render the shared placeholder instead of fetching and rendering API data, including loading, empty, and error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Failure meaning: the backend TypeScript project has a type-check error, which must be fixed before implementation is considered complete.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Failure meaning: the frontend TypeScript check or Vite production build failed, so the presentation implementation is not production-ready.
