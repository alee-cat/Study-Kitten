# Changelog

## [Unreleased]

### Added
- Backend integration tests for authentication, courses, assignments, milestones, study plans, and study tasks.
- Backend unit tests for services and utilities.
- Automated test coverage reporting.
- GitHub Actions CI checks.
- OWASP Top 10 security review.
- Development workflow documentation.

### Improved
- Backend validation and authorization handling.
- Error handling for invalid requests and unauthorized access.
### Milestone 3

#### Added

- User registration and welcome screens.
- Interactive study companion reactions.
- Docker containerization and Docker Compose configuration.
- Automated staging and manually initiated production deployment workflows.
- GitHub Container Registry image publishing.
- Automated uptime checks.
- Maintenance plan and risk register.
- Local setup instructions and environment configuration examples.
- Frontend automated testing using Jest and React Native Testing Library.
- 46 frontend tests across 8 test suites.
- Branch protection and required CI checks.

#### Improved

- Frontend and backend integration.
- Web and mobile compatibility.
- Date picker compatibility across platforms.
- Navigation and authentication flow.
- Automated quality metrics and coverage reporting.
- CI verification through frontend automated testing, linting, TypeScript verification, and production builds.
- Dependency security and vulnerability management.
- Project documentation.
- Mobile regression testing and security verification.

#### Fixed

- Web navigation and settings menu visibility.
- Cross-origin resource sharing configuration.
- Frontend lint errors.
- Backend dependency vulnerabilities.
- Critical MongoDB driver vulnerabilities through an update to version 7.10.0.
- TypeScript configuration for frontend automated testing.
- Study task completion test selector.
- Integration and configuration conflicts.
- Missing JWT secret protection in staging and production.

#### Changed

- Replaced the assignment dashboard with course-based navigation and calendar tracking.
- Limited completion tracking to study tasks.
- Removed priority selection from the frontend.
