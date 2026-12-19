# Sprints
## Sprint 1 — fictional wayfinding (in progress)
Acceptance: 12 booths, exact booth search before fuzzy, map selection and share links, independent directory, mobile layout, static deployment, data validation and CI. Results: production build passed; five importer tests and two Chromium browser tests passed (390px and 1440px); exact search, selection, deep link, category search, image failure and no horizontal overflow checked. Vite upgraded to 7.3.8; npm audit reports zero vulnerabilities. Badge check passed. Public Vercel browser check passed at rv-show-floorplan.vercel.app. CI failed on ubuntu-latest (26.04 unsupported by installed Playwright); pinned Ubuntu 24.04 runner, recheck pending. Visual review pending.
## Sprint 2 — Tampa
Obtain authorization; confirm one section and directory, spot-check locations, test phone and slow network, keep fictional fixture.
## Sprint 3 — organizer editing
Only if CSV workflow is too slow. Authenticated editing and explicit publication; portable Postgres if needed. Notify owner before new Supabase project.


## Sprint 2a — attendee interface refinement
MengTo iterate-until-verified: directory-first phone layout, explicit map/directory switch, automatic map reveal on booth selection, larger zoom controls, compact hierarchy. Local build and five importer plus three browser tests passed. Screenshot visual inspection and remote preview verification outstanding. Tampa reuse permission remains unresolved.

## Sprint 2b — exhibition signage visual system
Replaced generic card styling with flat editorial directory, numbered sections, organizer accent masthead and high contrast map markers. Build, five importer tests and seven Chromium tests passed at 390, 768, 1024 and 1440px. Visual screenshot review and hosted CI pending.

## Sprint 2c — anti-template refinement
Removed decorative branding and numbering; neutral map workspace, contextual booth details and permalink, documented DESIGN.md. Five importer and eight browser tests passed. Visual inspection and hosted checks pending.

## Sprint 2d — responsive cartography
Added zoom-dependent markers, collision suppression, resize observer, map legend and new visitor guide styling. Five importer and nine browser tests passed locally; hosted and manual visual review pending.

## Sprint 3 — global discovery (implementation started)
Global search across map areas, category and area filters, local saved exhibitors. CI pending. Next: event registry, hierarchical areas, sourced Tampa data, model facets, itinerary, offline and organizer roles. No unverified coordinates or model inventory.

## Sprint 4 — event registry
Added event selection, isolated datasets, hierarchical area metadata and preliminary Tampa/Hershey entries. No invented booth positions. CI pending; source verification, geographic maps and actual exhibitor import remain open.

## Sprint 5 — fictional multi-area campus
27 exhibitors across four areas, original schematic maps, cross-area search and deep-link regression. Build, five importer and twelve browser tests passed locally.

## Stable map navigation
Preserve zoom and directory scroll, restore per-area view, fit only on first reveal, clickable polygon footprints and irregular boundaries. Build, 5 importer and 13 browser tests passed.

## Sprint 7
Removed 2026 editions. PostgreSQL-backed admin login, sessions, event editor and read API implemented. Hosted database provisioning and security hardening pending.

## Sprint 8 — API validation
- Validate area hierarchy, polygon bounds, booth coordinates and exhibitor references before saving.
- Return actionable validation errors and exercise the database API in CI.

## Sprint 9 — token-free registration
Remove the deployment setup-token requirement from browser and API registration. Preserve serialized first-account administrator assignment and standard roles for later registrations. CI and hosted verification pending.

## Sprint 10 — visual floor plan builder (implementation)
Acceptance: create/select event, edit event details and areas, place booths on a map or via coordinates, manage exhibitor assignments, preserve advanced JSON and existing API validation, publish through authenticated API, responsive layout and browser regression. Implementation in progress; CI and deployment verification pending.
## Sprint 11 — graphical layout authoring
Map image upload/storage, rectangular and polygon booth/area drawing, drag and resize, undo/redo, zoom/pan and keyboard placement. Preserve existing datasets and validate geometry.
## Sprint 12 — organizer workflow
Persistent drafts and preview, CSV import with validation, publication history, organizer-scoped roles and configurable branding. Add event duplication and archival.

### Sprint 11 — editor foundation
Added bounded draft undo/redo and centered zoom/fit controls, with browser regression assertions. History is session-local and resets on dataset load. CI verification pending. Remaining: pan, image upload, shape drawing, dragging and resizing.
