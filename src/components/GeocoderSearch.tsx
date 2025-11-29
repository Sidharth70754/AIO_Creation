import { FormEvent, useState } from 'react';
import type { LatLngExpression } from 'leaflet';

export interface GeocoderSearchProps {
  onResult: (center: LatLngExpression) => void;
}

export function GeocoderSearch({ onResult }: GeocoderSearchProps) {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    try {
      const url = new URL('https://nominatim.openstreetmap.org/search');
      url.searchParams.set('q', query);
      url.searchParams.set('format', 'json');
      url.searchParams.set('limit', '1');

      const res = await fetch(url.toString(), {
        headers: {
          'Accept-Language': 'en',
          'User-Agent': 'aoi-map-assignment/1.0 (educational)'
        }
      });
      const data = (await res.json()) as { lat: string; lon: string }[];
      if (data[0]) {
        onResult([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
      }
    } catch {
      // ignore errors, not critical for assignment
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="pointer-events-auto flex items-center gap-2 rounded-xl bg-slate-900/80 px-3 py-2 text-xs text-slate-100 shadow-lg ring-1 ring-slate-800"
      data-testid="geocoder"
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search address or place"
        className="h-7 flex-1 rounded-md border border-slate-800 bg-slate-900 px-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-brand focus:outline-none"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="rounded-md bg-brand px-3 py-1 text-xs font-medium text-white disabled:opacity-60"
      >
        {isLoading ? 'Searching…' : 'Search'}
      </button>
    </form>
  );
}


