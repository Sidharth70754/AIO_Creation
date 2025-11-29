import { useAoiStore, type ActiveTool } from '@/hooks/useAoiStore';

const tools: { id: ActiveTool; label: string }[] = [
  { id: 'pan', label: 'Pan' },
  { id: 'point', label: 'Point' },
  { id: 'line', label: 'Line' },
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'polygon', label: 'Polygon' }
];

interface MapToolbarProps {
  onLocate?: () => void;
  onToggleLayers?: () => void;
}

export function MapToolbar({ onLocate, onToggleLayers }: MapToolbarProps) {
  const { activeTool, setActiveTool } = useAoiStore();

  return (
    <div
      className="pointer-events-auto flex flex-col gap-2 rounded-xl bg-slate-900/80 p-2 text-xs text-slate-100 shadow-lg ring-1 ring-slate-800"
      data-testid="map-toolbar"
    >
      <div className="flex gap-1">
        {tools.map((tool) => (
          <button
            key={tool.id ?? 'none'}
            type="button"
            onClick={() => setActiveTool(tool.id)}
            className={`rounded-md px-2 py-1 font-medium transition ${
              activeTool === tool.id
                ? 'bg-brand text-white'
                : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700'
            }`}
            aria-pressed={activeTool === tool.id}
            aria-label={tool.label}
          >
            {tool.label}
          </button>
        ))}
      </div>
      <div className="flex gap-1">
        <button
          type="button"
          onClick={onToggleLayers}
          className="flex-1 rounded-md bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700"
        >
          Layers
        </button>
        <button
          type="button"
          onClick={onLocate}
          className="flex-1 rounded-md bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700"
        >
          Locate me
        </button>
      </div>
    </div>
  );
}


