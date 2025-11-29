## AOI Creation Map – React + TypeScript + Vite

Single-page AOI creation tool with NRW orthophoto WMS basemap, built with React, TypeScript, Vite, Tailwind, Leaflet, and Playwright.

---

### Map Library Choice (why selected, alternatives rejected)

**Chosen: Leaflet + React-Leaflet**
- **Mature ecosystem**: battle-tested for raster maps and WMS, excellent documentation.
- **WMS support**: first-class `WMSTileLayer` makes integration with `https://www.wms.nrw.de/geobasis/wms_nw_dop` trivial.
- **Lightweight**: small bundle size and no WebGL requirement, ideal for a focused AOI editor.
- **React-Leaflet**: idiomatic React bindings, easy component composition and state integration.

**Alternatives considered**
- **MapLibre GL JS**: great vector support and styling but heavier, more complex to tune for WMS-only workloads.
- **OpenLayers**: very powerful for GIS, but steeper learning curve and less ergonomic React integration for a small SPA.
- **Google Maps JS**: proprietary, requires API key and billing, not ideal for a pure frontend assignment with open data.

Leaflet offered the best balance of **simplicity, WMS support, and React integration** for this assignment.

---

### Architecture Decisions

- **Vite + React + TypeScript**: fast dev iterations, strict typing, and straightforward production builds.
- **Tailwind CSS**: utility-first styling to reproduce the Figma layout quickly and consistently.
- **State management**: `zustand` store in `src/hooks/useAoiStore.ts` holds AOIs, active drawing tool, and selection.
- **Persistence**: `src/utils/storage.ts` encapsulates `localStorage` read/write using a single key (`aoi-map-assignment:aois`).
- **Map composition**:
  - `MapView` is the main map container (Leaflet + React-Leaflet).
  - `Sidebar` manages AOI list, metadata, and delete actions.
  - `MapToolbar` exposes drawing and layer controls.
  - `GeocoderSearch` uses Nominatim for optional geocoding search.
- **Type safety**: AOI shapes and variants are defined in `src/types/aoi.ts` using discriminated unions.
- **Testing**: Playwright config at root (`playwright.config.ts`) and tests in `tests/app.spec.ts`.

---

### Performance considerations (1000s of points/polygons)

- **Render strategy**
  - Leaflet efficiently handles hundreds to low thousands of vector features; for larger datasets we would:
    - Move from individual React components per feature to direct Leaflet layer manipulation outside of React’s reconciliation.
    - Use **marker clustering** or **generalization** for dense point sets.
    - Simplify polygons at current zoom level using a topology-preserving simplifier.
- **State updates**
  - `zustand` store updates AOIs immutably but avoids deep copying of large coordinate arrays except when necessary.
  - LocalStorage writes happen on AOI-level changes, not on every mouse move (no throttling required for this scale).
- **Map events**
  - Debounced map move/zoom handlers can be introduced if future requirements depend on frequent map changes (e.g., analytics, dynamic filters).
  - Current implementation already uses minimal work in move/zoom handlers (only updating center/zoom state).

---

### Testing strategy

- **Playwright E2E tests** (see `tests/app.spec.ts`):
  - **App loads**: verifies sidebar + map + toolbar are visible.
  - **WMS request**: waits for a flag set in `WMSTileLayer` loading handler to assert tiles are requested.
  - **Drawing persistence**: switches to point tool, clicks on the map, checks `localStorage` AOIs before and after reload.
- **Manual checks**
  - Overlay alignment of WMS against OSM tiles.
  - Drawing interactions for point, rectangle, and polygon tools.
  - Mobile and small viewport layout sanity check.

---

### Tradeoffs made

- **Drawing tools**:
  - Implemented custom drawing logic using React-Leaflet instead of fully wiring `leaflet-draw`, to keep the logic explicit and TypeScript-friendly.
  - Rectangle drawing is based on first and second click corners; polygon drawing completes on double-click.
- **LocalStorage only**
  - No backend persistence per assignment requirements; this limits sharing between browsers but keeps deployment simple.
- **Simplified styling**
  - Layout and colors are tuned to be close to the Figma design but avoid over-optimizing pixel-perfect typography differences that require exact fonts/assets.
- **Error handling**
  - Nominatim and geolocation failures are silently ignored to avoid complex UI error states for this assignment scope.

---

### Production readiness improvements

- **Robust error handling & logging** for geocoding, WMS errors, and localStorage quota issues.
- **Accessibility** improvements: additional ARIA labels, keyboard navigation for the map toolbar and AOI list.
- **Offline caching / PWA**: service worker for caching JS/CSS and possibly tiles for offline use.
- **Config-driven layers**: externalize WMS and basemap configuration into a JSON or environment-based config.
- **Internationalization (i18n)** for all labels and dates.
- **CI pipeline**: run `npm run lint` and `npm run test:e2e` on every push, with deployment to static hosting (e.g., Vercel, Netlify, S3).

---

### Time spent breakdown

- **Project scaffolding (Vite, TS, Tailwind, ESLint/Prettier)**: ~30–40 minutes.
- **Map integration + WMS + drawing interactions**: ~1.5–2 hours.
- **Sidebar UI + persistence + polishing**: ~1–1.5 hours.
- **Playwright tests + tuning selectors**: ~45–60 minutes.
- **README, docs, and final cleanup**: ~30 minutes.

---

### Setup instructions

1. **Install dependencies**

```bash
npm install
```

2. **Run the dev server**

```bash
npm run dev
```

Then open the printed URL, typically `http://localhost:5173`.

3. **Run Playwright tests**

Install Playwright browsers (first time only):

```bash
npx playwright install
```

Then run the E2E suite:

```bash
npm run test:e2e
```

Optional headed mode:

```bash
npm run test:e2e:headed
```

4. **Linting**

```bash
npm run lint
```

---

### API documentation (if any)

This project does not expose a backend API. It only calls:

- **Nominatim Search API** (optional geocoding)
  - Endpoint: `https://nominatim.openstreetmap.org/search`
  - Query parameters:
    - `q`: free-text query string (address or place name).
    - `format`: response format (set to `json`).
    - `limit`: maximum number of results (set to `1`).
  - Usage: see `src/components/GeocoderSearch.tsx`.

- **NRW WMS Service**
  - Base URL: `https://www.wms.nrw.de/geobasis/wms_nw_dop`
  - Protocol: WMS 1.3.0
  - Used via Leaflet’s `WMSTileLayer` in `src/components/MapView.tsx`.

---

### ER diagram or state diagram

**State diagram (simplified text form)**

- **AOI Store (`useAoiStore`)**
  - State:
    - `aois: AOI[]`
    - `activeTool: 'pan' | 'point' | 'polygon' | 'rectangle' | null`
    - `selectedAoiId: string | null`
  - Transitions:
    - `setActiveTool(tool)` → updates `activeTool`.
    - `addPoint(lat, lng)` → appends `PointAOI` to `aois` and persists to localStorage.
    - `addPolygon(coords, type)` → appends `PolygonAOI`/`RectangleAOI`.
    - `removeAoi(id)` → removes AOI and persists.
    - `selectAoi(id)` → updates `selectedAoiId`.
    - `replaceAll(aois)` → replaces list and persists.

Visually:

`Map events (click/dblclick)` → `useAoiStore` mutations → `MapView` + `Sidebar` re-render → `storage.ts` persists AOIs.

---

### Screenshots or GIF preview

> Replace these placeholders with real screenshots or GIFs from your environment.

- **Screenshot 1**: Full-page layout with sidebar on the left and map on the right.
- **Screenshot 2**: Example with several AOIs (points, polygons, rectangles) drawn on top of the WMS layer.
- **Screenshot 3**: Mobile/small viewport showing stacked layout.

---

### Bonus Features Implemented

- **Layer toggle panel**: WMS overlay can be toggled on/off via the `Layers` button in the `MapToolbar`.
- **Geocoding Search (Nominatim API)**: Search bar (top-left) centers the map on Nominatim results.
- **Save AOIs to localStorage**: AOIs persist across page reloads (see `storage.ts`).
- **ESLint + Prettier config**: Coding standards enforced via `.eslintrc.cjs` and `.prettierrc.json`.


#   A I O _ C r e a t i o n  
 