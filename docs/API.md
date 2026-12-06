# Event API v1

Public read endpoints: GET /api/v1/events, GET /api/v1/events/{id}, and GET /api/v1/events/{id}/areas, /booths or /exhibitors.

## Account access

- GET /api/v1/registration-status returns `firstAccountAvailable`.
- POST /api/v1/register accepts JSON `username`, `password`, and, **only for an empty user database**, `setupToken`. Usernames use 3–50 letters, digits, dots, underscores or hyphens. Passwords must be 12–1024 characters.
- The first registration becomes an administrator **only when** `INITIAL_ADMIN_SETUP_TOKEN` is set by the deployer to at least 24 characters and matches the supplied setup token. Without that setting, anonymous first-admin signup is disabled. This prevents a visitor from claiming an unconfigured public installation.
- Later registrations create ordinary `user` accounts, irrespective of any setup token sent. The database transaction locks the user table to prevent simultaneous first-account administrator creation.
- Existing installations are preserved. The role migration defaults previously created accounts to `admin` to retain their existing permissions.
- POST /api/v1/login returns an HttpOnly session cookie. GET /api/v1/session returns the authenticated username and role. POST /api/v1/logout invalidates the session.
- `ADMIN_USERNAME` and `ADMIN_PASSWORD` remain supported for deployment bootstrap; when provided, the seeded account is an administrator. Remove them after initial provisioning if no longer needed, since they are not user-facing configuration.
- The initial setup token is a **deployment secret**, not a public client setting. Generate a unique random value and set it as `INITIAL_ADMIN_SETUP_TOKEN` only in the deployment environment. No token is stored in source control. After administrator setup, remove it. Do not reuse it across projects.

## Administration

PUT /api/v1/events/{id} accepts a complete event dataset and requires an authenticated account with role `admin`; untrusted or standard-user edits are rejected. Use the demo event response as a working schema example. Area IDs must be unique; parent relationships must be acyclic; polygons and booth coordinates must fit their coordinate frames. Exhibitor booth references must exist or be empty. Invalid datasets return HTTP 400 without changing stored data.

Docker uses local PostgreSQL. Hosted deployments require DATABASE_URL. Public reads do not require credentials. Scoped integration write tokens and organizer isolation are not yet implemented.
