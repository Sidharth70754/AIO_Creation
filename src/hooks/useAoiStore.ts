import { create } from 'zustand';
import { nanoid } from 'nanoid/non-secure';
import type { AOI, AOIGeometryType } from '@/types/aoi';
import { loadAOIs, saveAOIs } from '@/utils/storage';

export type ActiveTool = AOIGeometryType | 'pan' | null;

interface AoiState {
  aois: AOI[];
  activeTool: ActiveTool;
  selectedAoiId: string | null;
  setActiveTool: (tool: ActiveTool) => void;
  addPoint: (lat: number, lng: number) => void;
  addLine: (coords: { lat: number; lng: number }[]) => void;
  addPolygon: (coords: { lat: number; lng: number }[], type: AOIGeometryType) => void;
  removeAoi: (id: string) => void;
  selectAoi: (id: string | null) => void;
  replaceAll: (aois: AOI[]) => void;
}

export const useAoiStore = create<AoiState>((set, get) => ({
  aois: loadAOIs(),
  activeTool: null,
  selectedAoiId: null,
  setActiveTool: (tool) => set({ activeTool: tool }),
  addPoint: (lat, lng) => {
    const now = new Date().toISOString();
    const aoi: AOI = {
      id: nanoid(),
      name: `Point ${get().aois.length + 1}`,
      createdAt: now,
      type: 'point',
      coordinates: { lat, lng }
    };
    set((state) => {
      const next = [...state.aois, aoi];
      saveAOIs(next);
      return { aois: next, selectedAoiId: aoi.id };
    });
  },
  addLine: (coords) => {
    const now = new Date().toISOString();
    const aoi: AOI = {
      id: nanoid(),
      name: `Line ${get().aois.length + 1}`,
      createdAt: now,
      type: 'line',
      coordinates: coords
    } as AOI;
    set((state) => {
      const next = [...state.aois, aoi];
      saveAOIs(next);
      return { aois: next, selectedAoiId: aoi.id };
    });
  },
  addPolygon: (coords, type) => {
    const now = new Date().toISOString();
    const aoi: AOI = {
      id: nanoid(),
      name: `${type === 'rectangle' ? 'Rectangle' : 'Polygon'} ${get().aois.length + 1}`,
      createdAt: now,
      type: type === 'rectangle' ? 'rectangle' : 'polygon',
      coordinates: coords
    } as AOI;
    set((state) => {
      const next = [...state.aois, aoi];
      saveAOIs(next);
      return { aois: next, selectedAoiId: aoi.id };
    });
  },
  removeAoi: (id) =>
    set((state) => {
      const next = state.aois.filter((a) => a.id !== id);
      saveAOIs(next);
      return { aois: next, selectedAoiId: state.selectedAoiId === id ? null : state.selectedAoiId };
    }),
  selectAoi: (id) => set({ selectedAoiId: id }),
  replaceAll: (aois) =>
    set(() => {
      saveAOIs(aois);
      return { aois };
    })
}));


