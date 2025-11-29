import { useAoiStore } from '@/hooks/useAoiStore';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    dateStyle: 'short',
    timeStyle: 'short'
  });

export function Sidebar() {
  const { aois, selectedAoiId, selectAoi, removeAoi } = useAoiStore();

  return (
    <aside
      className="flex w-full max-w-sm flex-col border-r border-slate-800 bg-slate-900/80 p-4 text-slate-50
      md:h-full md:min-h-0"
      data-testid="sidebar"
    >
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">AOI Creation</h1>
          <p className="text-xs text-slate-400">Define and manage Areas of Interest</p>
        </div>
      </header>

      <section className="mb-4 space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Active AOIs
        </h2>
        <div
          className="max-h-64 space-y-1 overflow-y-auto rounded-md border border-slate-800 bg-slate-900/60 p-2 text-xs"
          data-testid="aoi-list"
        >
          {aois.length === 0 && (
            <p className="text-slate-500">No AOIs yet. Use the tools to draw on the map.</p>
          )}
          {aois.map((aoi) => (
            <button
              key={aoi.id}
              type="button"
              onClick={() => selectAoi(aoi.id)}
              className={`flex w-full items-center justify-between rounded px-2 py-1 text-left transition
                ${
                  selectedAoiId === aoi.id
                    ? 'bg-brand/20 text-brand-100'
                    : 'hover:bg-slate-800/80'
                }`}
            >
              <div>
                <div className="text-xs font-medium">
                  {aoi.name}{' '}
                  <span className="ml-1 rounded bg-slate-800 px-1 text-[10px] uppercase tracking-wide text-slate-300">
                    {aoi.type}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">{formatDate(aoi.createdAt)}</div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeAoi(aoi.id);
                }}
                className="ml-2 rounded px-1 text-[10px] uppercase tracking-wide text-slate-400 hover:bg-red-500/10 hover:text-red-300"
              >
                Delete
              </button>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-auto space-y-2 text-[11px] text-slate-400">
        <p className="font-semibold text-slate-300">Instructions</p>
        <ol className="list-decimal space-y-1 pl-4">
          <li>Select a drawing tool from the toolbar.</li>
          <li>Click on the map to create points, polygons, or rectangles.</li>
          <li>AOIs are saved automatically in your browser.</li>
        </ol>
      </section>
    </aside>
  );
}


