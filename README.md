# Study Kitten

A cute, cat themed assignment and study tracking application for students.

## Requirements

- Node.js 24.13.1 (tested version)
- npm 11.8.0
- Docker and Docker Compose
- MongoDB 7
- Expo SDK 58

## Installation

From the project root:

```bash
cd server
npm ci
cd ../client
npm ci
cd ..
```

## Environment Configuration

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Replace the access and refresh token secret placeholders in
server/.env with separate, securely generated values.

Do not commit actual .env files or database credentials.

## Database Setup

From the project root:

```bash
docker compose up -d db
```

MongoDB runs on port 27018 and uses persistent Docker storage.

## Start the Backend

In a separate terminal:

```bash
cd server
npm run dev
```

The backend runs at http://localhost:4000.

## Start the Frontend

In a separate terminal:

```bash
cd client
npx expo start
```

Press w to open the web application.

For physical mobile devices, configure EXPO_PUBLIC_API_URL
using the computer's local network IP address instead of localhost.

## Frontend Verification

```bash
cd client
npm run lint
npx tsc --noEmit
npm test -- --runInBand
npm audit --audit-level=high
npx expo export --platform web
```

The production web build is generated in client/dist.

## Backend Verification

The backend tests require a separate .env.test configuration
and an isolated test database.

```bash
cd server
mkdir -p coverage
npm run lint
npm run test:coverage
npm audit
```

## Automated Testing Results

- Backend: 106 tests passed across 20 test suites.
- Frontend: 46 tests passed across 8 test suites.
- Total: 152 tests passed.
- Backend line coverage: 93.69%.
- Backend branch coverage: 87.92%.
- Backend function coverage: 94.12%.
- Frontend TypeScript verification: Passed.
- Frontend linting: 0 errors and 13 warnings.
- Production web build: Passed.
- All six applicable GitHub Actions checks passed.

Frontend automated tests use Jest and React Native Testing Library.
Backend tests use the Node.js test runner and Supertest.

Frontend code coverage has not been measured.

## Application Verification

- Create a new account
- Log in and verify navigation to Courses
- Add, edit, and delete courses
- Create assignments and tests
- Create study plans, milestones, and study tasks
- Mark study tasks as complete
- View due dates on the calendar
- Start and pause the study timer
- Verify study companion reactions
- Log out

## Documentation

- [Project Overview](docs/README.md)
- [Product Backlog](docs/BACKLOG.md)
- [SQA Plan](docs/quality/SQA-PLAN.md)
- [Defect Log](docs/quality/DEFECT-LOG.md)
- [Threat Model](docs/security/THREAT-MODEL.md)
- [Maintenance Plan](docs/quality/MAINTENANCE-PLAN.md)
- [Development Workflow](docs/quality/DEVELOPMENT-WORKFLOW.md)
- [OWASP Top 10 Review](docs/security/OWASP-REVIEW.md)
- [Changelog](CHANGELOG.md)

## Test Environment Configuration

```bash
cp server/.env.test.example server/.env.test
```

The test environment uses a separate database named StudyKittenTest.

Ensure the test database is isolated from development and production data before running tests.

The example token secrets are for local testing only.

## Database Initialization

The backend connects to MongoDB and creates database indexes automatically on startup.

No separate initialization or seed command is required for a new database.

The application uses the following collections:

- users
- courses
- assignments
- studyPlans
- milestones
- tasks

Users can create an account through the New User option on the welcome screen and populate their own courses and study tasks.

Migration of data from earlier application schemas is not currently supported.

## Containerized Backend

The backend can also run using Docker Compose.

Create a .env file in the project root containing:

```env
ACCESS_TOKEN_SECRET=replace-with-generated-access-secret
REFRESH_TOKEN_SECRET=replace-with-generated-refresh-secret
```

Replace the placeholders with separate, securely generated secrets.

Build and start the services:

```bash
docker compose up --build -d
```

Verify the backend:

```bash
curl http://localhost:4000/api/health
```

View container status:

```bash
docker compose ps
```

Stop the services:

```bash
docker compose down
```

The database uses persistent Docker storage.

When using the containerized backend, do not also run
npm run dev in the server directory, since both use port 4000.

## Demo Account

Select New User on the welcome screen to create a demo account.

After registration, the application automatically opens the Courses page.

Users can create sample courses, assignments, tests, study plans,
milestones, and study tasks to verify application functionality.

No pre-existing account is required for local testing.

## Known Limitations

- Assignment and test completion tracking is not available in the frontend.
- Task priorities are not exposed in the frontend.
- The study timer does not include an automated break cycle.
- Study companion customization and study streaks are not implemented.
- Migration of data from earlier application schemas is not supported.
- The frontend has 13 ESLint warnings and no lint errors.
- 22 moderate frontend dependency vulnerabilities remain.
- Three moderate vulnerabilities are reported when development dependencies are excluded.
- No high or critical frontend dependency vulnerabilities were identified.
- Forced dependency upgrades were deferred to maintain Expo compatibility.
