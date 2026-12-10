# Development Workflow

## Branching

- `main` contains the shared stable version of the project.
- Each team member works on a separate feature or task branch.
- Changes are pushed to the appropriate branch before being merged into `main`.
- Milestone work is merged into `main` after testing and review.


## Commits

- Commit messages briefly describe the change being made.
- Commits use a short type prefix such as `feat:`, `fix:`, `test:`, `ci:`, or `chore:`.
- Related changes are grouped into the same commit when practical.
- Changes are tested before they are merged into `main`.

## Pull Requests

- Changes are submitted through pull requests before merging into `main`.
- Team members review changes for functionality, code quality, and potential defects.
- Failed checks and identified defects are resolved before merging.
- Branch protection requires at least one approving review before merging into `main`.
- The most recent reviewable push must be approved.
- All required status checks must pass before merging.
- Branches must be up to date with `main` before merging.
- All review conversations must be resolved before merging.
- Force pushes, branch deletion, and bypassing branch protection rules are prohibited.


## Continuous Integration

- GitHub Actions runs automated quality checks.
- Backend checks include linting, unit tests, integration tests, and coverage reporting.
- Frontend checks include linting, TypeScript verification, automated tests, and production build verification.
- Frontend automated tests use Jest and React Native Testing Library.
- Dependency audits identify known security vulnerabilities.
- Docker smoke tests verify that the containerized backend starts successfully.
- Automated checks run on pull requests and pushes to main.
- Failed CI checks prevent the backend container image from being published.
- Required CI checks include docker-build, client-checks, compose-smoke, dependency-audit, lint, and server-tests.


## Continuous Deployment

- Successful builds on `main` publish a backend container image to GitHub Container Registry.
- Staging deployments are automated.
- Production deployments are manually initiated after staging verification.


## Releases

- Significant project versions are recorded in CHANGELOG.md.
- Git tags identify milestone submissions and stable releases.
- Release versions are verified through automated tests and manual application testing.
- The final application release is identified by the `v1.0` tag.
