# Study Kitten SQA Plan - v1

## Testing
- Unit tests: Services and Repositories
- Integration tests: Routes via Supertest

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

- GitHub Actions automates linting, backend testing, dependency auditing, and container smoke testing
- Applicable checks should pass before merging into main

## Release Verification

- Relevant tests pass
- The minimum coverage target is met
- No blocking lint or TypeScript errors remain
- The production build succeeds
- Deployment and smoke tests pass
- Known limitations are documented
