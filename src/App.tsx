import { Sidebar } from '@/components/Sidebar';
import { MapView } from '@/components/MapView';

function App() {
  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-50 md:flex-row">
      <Sidebar />
      <main className="flex-1 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-6">
        <div className="mx-auto flex h-full max-w-6xl flex-col gap-4">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Map Studio
              </h2>
              <p className="text-xs text-slate-400">
                Draw Areas of Interest on top of NRW orthophoto basemap.
              </p>
            </div>
            <div className="hidden items-center gap-2 text-[11px] text-slate-400 md:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Autosaved locally</span>
            </div>
          </header>
          <section className="flex min-h-0 flex-1">
            <MapView />
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;


