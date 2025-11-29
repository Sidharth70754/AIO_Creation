A single-page application to create Areas of Interest (AOIs) on top of NRW’s orthophoto WMS basemap. Built with React, TypeScript, Vite, Tailwind CSS, Leaflet, and Playwright, following the Flowbit assignment requirements.

🚀 Features
Load NRW Orthophoto WMS (wms_nw_dop)

Draw points, rectangles, and polygons

Persist AOIs using localStorage

Sidebar to view & manage AOIs

Toolbar for drawing tools & layer toggle

Geocoding Search (Nominatim)

Fully responsive layout matching the Figma design

🗺️ Map Library Choice
Chosen: Leaflet + React-Leaflet
Excellent WMS support

Lightweight & fast

Mature ecosystem for drawing and overlays

Best fit for raster-based assignments
Alternatives considered: MapLibre (heavier), OpenLayers (complex), Google Maps (paid).

🏛️ Architecture
React + TS + Vite for fast development

Tailwind CSS for UI

Zustand for AOI state & active tool

LocalStorage for persistence

MapView + Sidebar + Toolbar for clear separation of concerns

⚡ Performance
Designed to scale for 1000+ AOIs:

Direct Leaflet layer manipulation (not React DOM)

Polygon simplification possible when scaling

Optional clustering for point-heavy datasets

Debounced map events (future extension)

🧪 Testing (Playwright)
Includes 3 key E2E tests:

App & map load

WMS tiles requested

Drawing a point persists after reload

Run tests:

bash
Copy code
npx playwright install
npm run test:e2e
📦 Setup
bash
Copy code
npm install
npm run dev
Open: http://localhost:5173

🔧 Tradeoffs
Kept styling simple & close to Figma without over-optimizing pixel precision

LocalStorage instead of backend (assignment requirement)

Minimal error states to keep UI clean

