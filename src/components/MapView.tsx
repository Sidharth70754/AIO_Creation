import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  WMSTileLayer,
  Marker,
  Polygon,
  Rectangle,
  Polyline,
  useMap,
  useMapEvents
} from 'react-leaflet';
import type { LatLngExpression, LeafletMouseEvent } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import { useAoiStore } from '@/hooks/useAoiStore';
import { MapToolbar } from './MapToolbar';
import { GeocoderSearch } from './GeocoderSearch';

const NRW_WMS_URL = 'https://www.wms.nrw.de/geobasis/wms_nw_dop';

const PRESET_CITIES: { name: string; center: LatLngExpression; zoom: number }[] = [
  { name: 'Düsseldorf', center: [51.2277, 6.7735], zoom: 12 },
  { name: 'Köln', center: [50.9375, 6.9603], zoom: 12 },
  { name: 'Dortmund', center: [51.5136, 7.4653], zoom: 12 },
  { name: 'Essen', center: [51.4556, 7.0116], zoom: 12 },
  { name: 'Bonn', center: [50.7374, 7.0982], zoom: 12 }
];

function DrawingLayer() {
  const { activeTool, addPoint, addLine, addPolygon } = useAoiStore();
  const [tempCoords, setTempCoords] = useState<LatLngExpression[]>([]);

  useMapEvents({
    click(e: LeafletMouseEvent) {
      if (activeTool === 'point') {
        addPoint(e.latlng.lat, e.latlng.lng);
      } else if (activeTool === 'line') {
        setTempCoords((prev) => [...prev, e.latlng]);
      } else if (activeTool === 'polygon') {
        setTempCoords((prev) => [...prev, e.latlng]);
      } else if (activeTool === 'rectangle') {
        setTempCoords((prev) => (prev.length === 0 ? [e.latlng] : [prev[0], e.latlng]));
      }
    },
    dblclick() {
      if (activeTool === 'line' && tempCoords.length >= 2) {
        addLine(
          tempCoords.map((c) => ({ lat: (c as any).lat, lng: (c as any).lng }))
        );
        setTempCoords([]);
      } else if (activeTool === 'polygon' && tempCoords.length >= 3) {
        addPolygon(
          tempCoords.map((c) => ({ lat: (c as any).lat, lng: (c as any).lng })),
          'polygon'
        );
        setTempCoords([]);
      } else if (activeTool === 'rectangle' && tempCoords.length === 2) {
        addPolygon(
          tempCoords.map((c) => ({ lat: (c as any).lat, lng: (c as any).lng })),
          'rectangle'
        );
        setTempCoords([]);
      }
    }
  });

  const rectangleBounds = useMemo(() => {
    if (tempCoords.length !== 2) return null;
    return [tempCoords[0], tempCoords[1]] as [LatLngExpression, LatLngExpression];
  }, [tempCoords]);

  return (
    <>
      {activeTool === 'line' && tempCoords.length > 1 && (
        <Polyline positions={tempCoords} pathOptions={{ color: '#3B82F6', dashArray: '4 4' }} />
      )}
      {activeTool === 'polygon' && tempCoords.length > 1 && (
        <Polygon positions={tempCoords} pathOptions={{ color: '#3B82F6', dashArray: '4 4' }} />
      )}
      {activeTool === 'rectangle' && rectangleBounds && (
        <Rectangle
          bounds={rectangleBounds}
          pathOptions={{ color: '#3B82F6', dashArray: '4 4' }}
        />
      )}
    </>
  );
}

export function MapView() {
  const { aois, selectedAoiId } = useAoiStore();
  const [center, setCenter] = useState<LatLngExpression>([51.5, 7.5]);
  const [zoom, setZoom] = useState(8);
  const [showWms, setShowWms] = useState(true);

  function MapEffects() {
    const map = useMapEvents({
      moveend: () => {
        const c = map.getCenter();
        setCenter([c.lat, c.lng]);
      },
      zoomend: () => setZoom(map.getZoom()),
      dblclick: (e) => {
        // prevent Leaflet default zoom on double click (we use it to finish drawings)
        e.originalEvent.preventDefault();
      }
    });

    useEffect(() => {
      if (!selectedAoiId) return;
      const aoi = aois.find((x) => x.id === selectedAoiId);
      if (!aoi) return;
      if (aoi.type === 'point') {
        map.setView(aoi.coordinates, 14);
      } else if (aoi.coordinates.length) {
        map.fitBounds(aoi.coordinates as LatLngExpression[]);
      }
    }, [selectedAoiId, aois, map]);

    return null;
  }

  async function handleLocate() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setCenter([pos.coords.latitude, pos.coords.longitude]);
      setZoom(13);
    });
  }

  function ZoomControls() {
    const map = useMap();
    return (
      <div className="leaflet-top leaflet-right pointer-events-auto">
        <div className="m-4 flex flex-col gap-2 rounded-xl bg-slate-900/80 p-2 text-xs text-slate-100 shadow-lg ring-1 ring-slate-800">
          <button
            type="button"
            onClick={() => map.zoomIn()}
            className="rounded-md bg-slate-800/80 px-2 py-1 hover:bg-slate-700"
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => map.zoomOut()}
            className="rounded-md bg-slate-800/80 px-2 py-1 hover:bg-slate-700"
            aria-label="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => map.setView(center, zoom)}
            className="rounded-md bg-slate-800/80 px-2 py-1 text-[11px] hover:bg-slate-700"
            aria-label="Reset view"
          >
            Reset
          </button>
        </div>
      </div>
    );
  }

  function handleCityChange(e: ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    if (!value) return;
    const city = PRESET_CITIES.find((c) => c.name === value);
    if (!city) return;
    setCenter(city.center);
    setZoom(city.zoom);
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full"
        zoomControl={false}
        data-testid="leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {showWms && (
          <WMSTileLayer
            url={NRW_WMS_URL}
            params={{
              layers: 'nw_dop_rgb',
              format: 'image/png',
              transparent: false,
              version: '1.3.0'
            }}
            eventHandlers={{
              loading: () => {
                // marker for tests
                (window as any).__wmsLoading = true;
              }
            }}
          />
        )}

        {aois.map((aoi) => {
          if (aoi.type === 'point') {
            return <Marker key={aoi.id} position={aoi.coordinates} />;
          }
          if (aoi.type === 'line') {
            if (!aoi.coordinates.length) return null;
            return (
              <Polyline
                key={aoi.id}
                positions={aoi.coordinates}
                pathOptions={{ color: '#22c55e' }}
              />
            );
          }
          if (aoi.type === 'rectangle') {
            if (aoi.coordinates.length < 2) return null;
            const [a, b] = aoi.coordinates;
            return (
              <Rectangle
                key={aoi.id}
                bounds={[
                  [a.lat, a.lng],
                  [b.lat, b.lng]
                ]}
                pathOptions={{ color: '#22c55e' }}
              />
            );
          }
          return (
            <Polygon
              key={aoi.id}
              positions={aoi.coordinates}
              pathOptions={{ color: '#22c55e' }}
            />
          );
        })}

        <DrawingLayer />
        <MapEffects />
        <ZoomControls />
      </MapContainer>

      <div className="pointer-events-none absolute left-4 top-4 z-[1000] flex flex-col gap-3">
        <MapToolbar
          onLocate={handleLocate}
          onToggleLayers={() => setShowWms((prev) => !prev)}
        />
        <div className="pointer-events-auto flex gap-2">
          <select
            onChange={handleCityChange}
            defaultValue=""
            className="h-8 rounded-md border border-slate-800 bg-slate-900 px-2 text-xs text-slate-100"
          >
            <option value="" disabled>
              Select city…
            </option>
            {PRESET_CITIES.map((city) => (
              <option key={city.name} value={city.name}>
                {city.name}
              </option>
            ))}
          </select>
        </div>
        <GeocoderSearch
          onResult={(pos) => {
            setCenter(pos);
            setZoom(13);
          }}
        />
      </div>
    </div>
  );
}


