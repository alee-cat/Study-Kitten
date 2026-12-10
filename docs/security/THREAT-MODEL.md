# docs/security/THREAT-MODEL.md

## Attack Surface
- POST /api/auth/register — unauthenticated, accepts email/displayName/password
- POST /api/auth/login — unauthenticated, accepts email/password
- POST /api/courses — authenticated, accepts title/professor
- GET /api/courses — authenticated, returns course title/professor
- POST /api/assignments — authenticated, accepts title/assignmentType/dueDate/completionStatus/priority
- GET /api/assignments — authenticated, returns title/assignmentType/dueDate/completionStatus/priority
- POST /api/study-tasks — authenticated, accepts title/description/milestoneId
- GET /api/study-tasks — authenticated, returns title/description/milestoneId
- JWT access tokens — bearer, sent in Authorization header

- POST and GET /api/study-plans — authenticated
- POST and GET /api/milestones — authenticated
- PATCH and DELETE endpoints — authenticated
- JWT refresh tokens

## STRIDE Analysis, with Risk Rating
| Component                 | Threat                                                         | Category | Likelihood | Impact | Mitigation |
|---------------------------|----------------------------------------------------------------|---|--------|---|---|
| POST /api/auth/login      | Unlimited login attempts allow brute force credential guessing | Denial of Service | Medium | High | Limit amount of attempts |
| POST /api/auth/register   | JSON object in login fields                                    | Tampering/Injection | Medium | High | Type-checking |
| POST /api/auth/login      | Login reveals if email exists                                  | Information disclosure | Medium | Medium | Return INVALID_CREDENTIALS |
| JWT tokens                | Modified payload                                               | Tampering | Medium | High | Verify with jwt.verify |
| POST and GET /api/courses | Unauthenticated access | Spoofing | Medium | High | Require Authentication |
| POST and GET /api/assignments | Accessing, editing, or deletling another user's assignment | Elevation | Low | Medium | Require a user ID |
| POST and GET /api/study-tasks | Joined course object leaking userId | Information disclosure | Medium | High | Remove course.userId from export |
| POST and GET /api/courses | Unlimited course creation and very large title fields | Denial of service | Medium | High | Max length |

## Implemented Security Controls

- Password hashing using bcrypt with a cost factor of 10
- Password hashes excluded from registration and login responses
- Minimum password length validation
- Input type-checking
- Generic INVALID_CREDENTIALS response
- Access and refresh token verification using jwt.verify
- Authentication middleware for protected routes
- User ID filtering for database queries
- Configurable CORS middleware
- Environment variables for database credentials and JWT secrets
- Required JWT secrets in staging and production
- Dependency vulnerability auditing

## Remaining Security Risks

- Login rate limiting has not been verified as implemented
- Maximum input length restrictions require further verification
- 22 moderate frontend dependency vulnerabilities remain, including 3 reported when development dependencies are excluded
- Production CORS and JWT environment configuration require verification
- Additional cross-account access and resource ownership testing is recommended

## Scope Changes

- Assignment priority and completion status remain in the backend but are not exposed in the frontend
- Study tasks are associated with milestones
- Study plans and milestones are authenticated resources

## OWASP Top 10 Review

| Risk | Mitigation | Status |
|------|------------|--------|
| A01: Broken Access Control | Authentication middleware and user ID filtering | Implemented; further testing needed |
| A02: Cryptographic Failures | bcrypt password hashing and environment variables for secrets | Partially verified |
| A03: Injection | Input type-checking and structured database queries | Partially verified |
| A04: Insecure Design | STRIDE threat modeling and security testing | Partially addressed |
| A05: Security Misconfiguration | Configurable CORS and environment variables | Production verification pending |
| A06: Vulnerable and Outdated Components | Dependency auditing | Known vulnerabilities remain |
| A07: Identification and Authentication Failures | JWT verification and password validation | Implemented; rate limiting remains a risk |
| A08: Software and Data Integrity Failures | Dependency lockfiles and CI checks | Partially addressed |
| A09: Security Logging and Monitoring Failures | Application monitoring and health checks | Security-specific logging needs improvement |
| A10: Server-Side Request Forgery | Review server-side requests and external URLs | Further review needed |

## Security Fixes

| Dependency | Before | Repair | After |
|------------|--------|--------|-------|
| cross-spawn | Vulnerable dependency version | Upgraded to patched release (commits c1a9e2f and b8da7f8) | No longer reported by backend audit |
| minimatch | 1 low severity vulnerability | npm audit fix | 0 backend vulnerabilities |

| MongoDB driver | Critical vulnerabilities | Updated to version 7.10.0 using npm audit fix | 0 backend vulnerabilities |

## Security Fix Verification

- Backend dependency audit: 0 vulnerabilities
- Backend tests: 106 passed, 0 failed
- Cross-account security tests: 16 passed
- JWT secret configuration checks passed
- Line coverage: 93.69%
- Branch coverage: 87.92%
- Function coverage: 94.12%

- Frontend tests: 46 passed, 0 failed
- Frontend authentication and session handling tests passed
- Frontend dependency audit: 22 moderate vulnerabilities
- Frontend production dependency audit: 3 moderate vulnerabilities
- High and critical frontend vulnerabilities: 0
- GitHub Actions dependency audit: Passed

Moderate frontend dependency vulnerabilities remain unresolved. Forced dependency upgrades were deferred to maintain Expo compatibility.
