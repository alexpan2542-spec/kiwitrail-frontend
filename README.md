# KiwiTrail

Find walking tracks, huts and campsites across New Zealand on one map.

**Live:** https://kiwitrail.vercel.app ·
**API:** [nz-data-backend](https://github.com/alexpan2542-spec/nz-data-backend)

[![CI](https://github.com/alexpan2542-spec/kiwitrail-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/alexpan2542-spec/kiwitrail-frontend/actions/workflows/ci.yml)

![KiwiTrail: the Tongariro Alpine Crossing with its route, huts, peaks and facilities](docs/screenshot.jpg)

## What it does

- **One map for 2,590 places:** 1,349 tracks, 929 huts and 312 campsites from the
  Department of Conservation (DOC). Markers group into clusters when you zoom out, and
  the list always shows the same items as the map.
- **Search as you type:** tracks, huts, campsites, regions, towns and about 45,000 NZ
  place names, with small typos allowed.
- **Filters:** type, difficulty, walking time and more.
- **Detail page** for every place: key facts, the track line on the map, photos with
  their credit and licence, and DOC's own information (with a link back to DOC for live
  alerts).
- **Facilities and peaks** (toilets, parking, shelters, viewpoints) appear from zoom 13.
- **3D terrain view** of a track (MapLibre GL).
- **Sign in with Google** to save places, mark tracks as completed, like and comment.

## Tech

React 19 · TypeScript · Vite · Leaflet (react-leaflet) · Supercluster ·
MapLibre GL (3D) · oxlint · GitHub Actions (lint + build) · Vercel

The backend is a separate repo, [nz-data-backend](https://github.com/alexpan2542-spec/nz-data-backend)
(FastAPI, PostgreSQL + PostGIS, Docker), shared with my other app,
[NZ Schools & Suburbs](https://github.com/alexpan2542-spec/nz-schools-suburbs).

## How it works

```
Browser ──> Vercel (this React app)
              │  /api/*  (rewrite in vercel.json)
              v
            api.kiwitrail.com ──> FastAPI ──> PostgreSQL + PostGIS
```

The app calls relative URLs (`/api/trails/...`). In development, Vite's proxy sends
them to the local API; on Vercel, a rewrite sends them to the live API. For the browser
the API is on the same site, so there is no CORS setup and the sign-in cookie is a
normal first-party cookie.

Photos are links, not copies: the app shows each photo from its source (DOC or
Wikimedia Commons) with its author and licence. Photos marked "©" on DOC's pages are
never shown.

## Run it locally

You need Node 26 and the backend running on port 8001 (see its README).

```bash
npm install
cp .env.example .env.local   # add your LINZ Basemaps key; the Google client ID is optional
npm run dev                  # http://localhost:5173
```

Checks (the same as CI): `npm run lint` and `npm run build`.

## Data and credits

| Source | What | Licence |
|---|---|---|
| [Department of Conservation](https://www.doc.govt.nz) | tracks, huts, campsites, page text and DOC photos | CC BY 4.0 |
| [LINZ](https://www.linz.govt.nz) | NZ Topo basemap, place names (Gazetteer), 8 m elevation | CC BY 4.0 |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | street map, facilities and peaks | ODbL |
| [Wikimedia Commons](https://commons.wikimedia.org) | extra photos where DOC has none we may show | each photo's own licence, credited in the app |

## Licence

The code is under the [MIT licence](LICENSE). The data and photos keep their own
licences (see above).
