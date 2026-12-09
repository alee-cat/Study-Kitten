# Defect Log

| ID | Cause Category | Description | Repair | Status |
|----|---------------|-------------|--------|--------|
| D-01 | UI Rendering | Timer screen failed because text was rendered outside a Text component. | Corrected the component structure. | Resolved |
| D-02 | API Integration | Study plan creation failed because the API route was unavailable. | Integrated the backend study plan routes. | Resolved |
| D-03 | Configuration | API requests depended on a hardcoded local address. | Configured the API URL through an environment variable. | Resolved |
| D-04 | Cross-Platform Compatibility | Web navigation did not match mobile navigation. | Updated the web navigation. | Resolved |
| D-05 | Cross-Platform Compatibility | Native date pickers did not function on the web. | Added web-compatible date inputs. | Resolved |
| D-06 | UI Layout | Settings menus appeared behind other interface elements. | Corrected the stacking order. | Resolved |
| D-07 | Configuration | Browser API requests were blocked by CORS restrictions. | Added configurable CORS middleware. | Resolved locally |
| D-08 | Code Quality | Unescaped characters caused ESLint errors. | Corrected the affected text expressions. | Resolved |
| D-09 | TypeScript | CSS imports caused TypeScript declaration errors. | Added CSS module declarations. | Resolved |
| D-10 | CI Configuration | The backend lint workflow lacked dependency installation. | Added dependency installation. | Resolved |
| D-11 | CI Configuration | Coverage output piping could conceal test failures. | Enabled pipeline failure detection. | Resolved |

| D-12 | Dependency Security | Critical MongoDB driver vulnerabilities caused the dependency audit to fail. | Updated the MongoDB driver to version 7.10.0. | Resolved |
| D-13 | TypeScript | Jest testing functions were not recognized by TypeScript. | Added Jest and Node types to the TypeScript configuration. | Resolved |
| D-14 | Automated Testing | The study task completion test used an unsupported test selector. | Added a checkbox test ID and updated the test selector. | Resolved |

## Outstanding Issues

- 13 frontend ESLint warnings
- 22 moderate frontend dependency vulnerabilities, including 3 reported when development dependencies are excluded
- Final mobile regression testing
- Production CORS verification
