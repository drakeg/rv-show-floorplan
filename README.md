# RV Show Floorplan

<!-- madmallard-badges:start -->
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white) ![Docker Compose](https://img.shields.io/badge/Docker%20Compose-2496ED?logo=docker&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

[![ci](https://github.com/drakeg/rv-show-floorplan/actions/workflows/ci.yml/badge.svg)](https://github.com/drakeg/rv-show-floorplan/actions/workflows/ci.yml) [![License](https://img.shields.io/github/license/drakeg/rv-show-floorplan)](https://github.com/drakeg/rv-show-floorplan/blob/HEAD/LICENSE) [![Issues](https://img.shields.io/github/issues/drakeg/rv-show-floorplan)](https://github.com/drakeg/rv-show-floorplan/issues) [![Pull requests](https://img.shields.io/github/issues-pr/drakeg/rv-show-floorplan)](https://github.com/drakeg/rv-show-floorplan/pulls)
<!-- madmallard-badges:end -->

Search-first, mobile-friendly event wayfinding. **All initial exhibitors and the map are fictional.** Tampa pilot sources and permission status: [sources](docs/SOURCES.md).

## Run
Install Node 22 (supported LTS), Python 3 and npm. Run `npm ci && npm run build`, then `npm run dev` for LAN access or serve dist/ with any static web host. Vercel uses the checked-in build configuration. Docker: copy .env.example to .env if desired, then `docker compose up --build`; default port 8088 on LAN.

## Update an event
Edit data/event.json, halls.json, booths.csv and exhibitors.csv independently. Coordinates are image pixels measured from the upper-left corner. Booth IDs are unique across halls. Leave exhibitor booth_id blank for Location pending. Do not guess locations. Replace public/maps/ artwork only with authorized files. Update date, run npm run build, review the output, then publish via PR. A booth link uses ?booth=B04. The fictional demo is retained for testing.

## Test
`npx playwright install chromium`, then `npm run build && npm test`. Python validates booth IDs, halls and coordinates. See SPRINTS.md for actual results.

MIT original code. Dependency licenses are preserved in credits.txt. Developed by Mad Mallard Solutions.


## Deployment options

Hosted: https://rv-show-floorplan.vercel.app. Self-hosted: `docker compose up -d --build --wait`, then open http://localhost:8088 or the Docker host LAN address on port 8088. Override PORT in .env. Update with `git pull --ff-only && docker compose up -d --build --wait`. Both deployments use the same static build; favorites remain browser-local and are not synchronized across origins. CI builds and smoke-tests the container.

## Administration and API
Open /admin.html. Create an account in the browser; the first account on an empty database becomes administrator. Subsequent accounts are standard users. Keep fresh installations private until the administrator registers. Alternatively, set ADMIN_USERNAME and a unique ADMIN_PASSWORD (minimum 12 characters) before startup. Bootstrap only creates missing users; it does not reset existing passwords. Docker uses persistent PostgreSQL; set DATABASE_URL to a compatible external PostgreSQL connection if preferred. For Vercel configure DATABASE_URL and provision the first administrator before exposing the installation publicly. Do not commit secrets. Public visitor data remains available as a static fallback when the database is unavailable.
Public GET /api/v1/events, /api/v1/events/{id}, /api/v1/events/{id}/exhibitors, /areas and /booths. Authenticated PUT /api/v1/events/{id} replaces an event dataset. The visual builder supports event details, areas, map image references, booth placement, and exhibitor assignments. Use Apply in each section, then Publish event to persist the draft. Advanced JSON remains available. Scoped roles, image uploads, polygon drawing, API write tokens and login rate limiting are follow-up work. Do not expose admin publicly until hardened.

API integration: see [API documentation](docs/API.md).
