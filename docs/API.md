# Event API v1

Public read endpoints: GET /api/v1/events, GET /api/v1/events/{id}, and GET /api/v1/events/{id}/areas, /booths or /exhibitors.

## Account access

- GET /api/v1/registration-status returns `firstAccountAvailable`.
- POST /api/v1/register accepts JSON `username`, `password`. Usernames use 3–50 letters, digits, dots, underscores or hyphens. Passwords must be 12–1024 characters.
- The first registration on an empty database becomes administrator. Keep a new installation private until the intended administrator registers, or provision an administrator before public exposure.
- Later registrations create ordinary `user` accounts, regardless of submitted role fields. The database transaction locks the user table to prevent simultaneous first-account administrator creation.
- Existing installations are preserved. The role migration defaults previously created accounts to `admin` to retain their existing permissions.
- POST /api/v1/login returns an HttpOnly session cookie. GET /api/v1/session returns the authenticated username and role. POST /api/v1/logout invalidates the session.
- `ADMIN_USERNAME` and `ADMIN_PASSWORD` remain supported for deployment bootstrap; when provided, the seeded account is an administrator. Remove them after initial provisioning if no longer needed, since they are not user-facing configuration.

## Administration

PUT /api/v1/events/{id} accepts a complete event dataset and requires an authenticated account with role `admin`; untrusted or standard-user edits are rejected. Use the demo event response as a working schema example. Area IDs must be unique; parent relationships must be acyclic; polygons and booth coordinates must fit their coordinate frames. Exhibitor booth references must exist or be empty. Invalid datasets return HTTP 400 without changing stored data.

Docker uses local PostgreSQL. Hosted deployments require DATABASE_URL. Public reads do not require credentials. Scoped integration write tokens and organizer isolation are not yet implemented.
