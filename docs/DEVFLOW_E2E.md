# DevFlow Repository Checks

## Backend Package
- **Root**: Backend/
- **Scripts**:
  - `npm ci`
  - `npm run lint`
  - `npm test`
  - `npm run build`
- **Tests**: Use a disposable PostgreSQL test database
- **Pull Request Base**: devflow-test

## Frontend Package
- **Root**: frontend/
- **Scripts**:
  - `npm ci`
  - `npm run lint`
  - `npm test`
  - `npm run build`
- **Pull Request Base**: devflow-test

**Note**: This document does not claim tests passed or edit unrelated files.
