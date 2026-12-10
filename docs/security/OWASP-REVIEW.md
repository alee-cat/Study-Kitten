# OWASP Top 10 Review

## A01: Broken Access Control

- Protected routes require authentication.
- User-owned resources are checked before they can be accessed, updated, or deleted.
- Tests verify that users cannot modify another user's courses, assignments, study plans, milestones, or tasks.
- Invalid ownership attempts are rejected by the server.


## A02: Cryptographic Failures

- Passwords are protected using password hashing rather than storing them as plain text.
- Password hashes are excluded from registration and login responses.
- JWT access and refresh tokens use configured secrets.
- Authentication tokens are verified before protected resources are accessed.


## A03: Injection

- Request data is validated before it is used by the application.
- Required fields are checked for valid values.
- IDs are validated before database operations.
- Automated tests verify that malformed IDs and invalid input are rejected.


## A04: Insecure Design

- User ownership is checked when creating, viewing, updating, and deleting resources.
- Related resources are checked to make sure they belong to the current user.
- Automated tests cover unauthorized access and invalid resource relationships.


## A05: Security Misconfiguration

- Environment variables are used for authentication secrets.
- Staging and production reject missing JWT secrets.
- Protected API routes use authentication middleware.
- Error responses use defined error codes and avoid exposing internal error details to clients.
- Automated tests verify authentication and error-handling behavior.


## A06: Vulnerable and Outdated Components

- Server dependencies are managed through `package.json` and `package-lock.json`.
- Dependency audits are included in the CI workflow.
- The CI workflow checks server and client dependencies for high-severity vulnerabilities.


## A07: Identification and Authentication Failures

- Registration validates required user information and password strength.
- Login rejects incorrect passwords and unknown email addresses.
- Protected routes require a valid access token.
- Invalid and missing tokens are rejected.
- Automated tests cover registration, login, invalid credentials, and protected routes.


## A08: Software or Data Integrity Failures

- The project uses Git for version control.
- Dependencies are managed with `package-lock.json`.
- CI checks the application through automated tests and dependency audits.
- Changes are reviewed and tested before being merged.


## A09: Security Logging and Monitoring Failures

- Server errors are logged by the application.
- Automated tests help identify authentication and authorization failures.
- CI provides automated feedback when tests or security checks fail.


## A10: Server-Side Request Forgery (SSRF)

- No user-controlled outbound URL fetching has been identified.
- Dedicated SSRF testing has not been performed.

## Additional Error Handling

- Invalid requests return defined error codes and HTTP status codes.
- Invalid IDs and missing required fields are rejected.
- Authentication and authorization errors are handled by the server.
- Automated tests verify expected error responses.


## Milestone 3 Security Improvements

- Updated cross-spawn to a patched release.
- Resolved the remaining low-severity minimatch vulnerability in the backend.
- Backend dependency audit reports zero known vulnerabilities.
- Configured CORS through environment variables.
- Added safe environment configuration examples.
- Configured the backend container to run as a non-root user.
- Backend regression testing passed all 106 tests.


## Remaining Security Risks

- 22 moderate frontend dependency vulnerabilities remain.
- Three moderate vulnerabilities are reported when development dependencies are excluded.
- No high or critical frontend dependency vulnerabilities were identified.
- Forced dependency upgrades were deferred to avoid incompatible Expo SDK changes.
- Authentication rate limiting has not been verified.
- Production CORS and JWT environment configuration require final verification.
- Dedicated security penetration testing has not been performed.


## Additional Dependency Security Fix

- The CI dependency audit identified a critical vulnerability in the MongoDB Node.js driver.
- Updated the MongoDB driver to version 7.10.0 using npm audit fix.
- Backend dependency vulnerabilities decreased from one critical vulnerability to zero.
- All 106 backend regression tests passed after the update.
- Line coverage remained at 93.92%.
- Branch coverage remained at 88.18%.
- Function coverage remained at 94.12%.

## Final Security Verification

- Backend dependency audit reports zero known vulnerabilities.
- Frontend dependency audit reports 22 moderate vulnerabilities.
- Both dependency audits meet the CI security threshold.
- A dependency fix dry run continued to report 22 moderate vulnerabilities.
- Forced dependency upgrades were avoided to maintain Expo compatibility.
- All 106 backend tests passed.
- All 16 existing cross-account security tests passed.
- JWT secret configuration checks passed.
- Line coverage: 93.69%.
- Branch coverage: 87.92%.
- Function coverage: 94.12%.
- All 46 frontend tests passed locally and in GitHub Actions.
- Frontend authentication tests cover registration, login, token storage, token refresh, and session handling.
- Remaining dependency vulnerabilities will be monitored during maintenance.
