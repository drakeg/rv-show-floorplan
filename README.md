# RV Show Floorplan

<!-- madmallard-badges:start -->
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white) ![Docker Compose](https://img.shields.io/badge/Docker%20Compose-2496ED?logo=docker&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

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
