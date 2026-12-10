# Study Kitten SQA Plan - v1

## Testing
- Unit tests: Services and Repositories
- Integration tests: Routes via Supertest
- Frontend tests: Jest and React Native Testing Library

## Definition of Done
- The feature is implemented
- The code runs without major errors
- The feature meets its acceptance criteria
- The code has been reviewed
- Relevant documentation is updated
- The code is merged into main

## Defect Tracking
- All discovered defects are logged in docs/quality/DEFECT-LOG.md
- Each entry records the cause and the repair
## Additional Testing

- Functional testing: Core application features
- Cross-platform testing: Mobile and web
- Smoke testing: Application health and API functionality
- Regression testing: Existing features after significant changes

## Code Coverage

- Minimum backend line coverage target: 80%
- Line, branch, and function coverage are collected
- The coverage target balances testing core functionality with development time

## Code Quality

- ESLint for code quality checks
- TypeScript for frontend type-checking
- Production build verification
- Dependency vulnerability auditing

## Continuous Integration

- GitHub Actions automates linting, backend and frontend testing, TypeScript verification, production builds, dependency auditing, and container smoke testing
- Applicable checks should pass before merging into main

## Release Verification

- Relevant tests pass
- The minimum coverage target is met
- No blocking lint or TypeScript errors remain
- The production build succeeds
- Deployment and smoke tests pass
- Known limitations are documented

## Final Testing Results
- Backend: 106 tests passed across 20 test suites
- Frontend: 46 tests passed across 8 test suites
- Total: 152 tests passed
- Backend line coverage: 93.69%
- Backend branch coverage: 87.92%
- Backend function coverage: 94.12%
- Frontend linting: 0 errors and 13 warnings
- TypeScript verification: Passed
- Production build: Passed
- GitHub Actions: All six applicable checks passed
- Frontend tests passed locally and in GitHub Actions
- Frontend code coverage has not been measured


## Mobile Regression Testing

Final mobile regression testing was completed on an iPhone 12 Pro Max using Expo Go.

- Welcome screen, registration, and login: Passed
- Course management: Passed
- Assignment and test management: Passed
- Study plans and milestones: Passed
- Study task management and completion: Passed
- Calendar and date pickers: Passed
- Study timer controls: Passed
- Interactive study kitten reactions: Passed
- Account management and logout: Passed
- Data persistence after logging back in: Passed

All tested mobile functionality passed. No application defects were identified during mobile regression testing.
