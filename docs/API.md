# Event API v1

Public read endpoints: GET /api/v1/events, GET /api/v1/events/{id}, and GET /api/v1/events/{id}/areas, /booths or /exhibitors.

Administration: POST /api/v1/login with JSON username and password; retain the returned session cookie. GET /api/v1/session checks authentication. PUT /api/v1/events/{id} accepts a complete event dataset. POST /api/v1/logout invalidates the session.

Use the demo event response as a working schema example. Area IDs must be unique; parent relationships must be acyclic; polygons and booth coordinates must fit their coordinate frames. Exhibitor booth references must exist or be empty. Invalid datasets return HTTP 400 without changing stored data. Unauthorized writes return 401.

Docker uses local PostgreSQL. Hosted deployments require DATABASE_URL. Public reads do not require credentials. Scoped integration write tokens and organizer isolation are not yet implemented.
