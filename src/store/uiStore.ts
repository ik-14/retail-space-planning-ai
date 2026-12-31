import { create } from 'zustand'

interface UIState {
  viewMode: '2d' | '3d'
  showLabels: boolean
  showImages: boolean
  panelOpen: boolean
  selectedPlacementId: string | null
  activeScreen: 'home' | 'editor'
  editorMode: 'manual' | 'ai'

  setViewMode: (viewMode: UIState['viewMode']) => void
  toggleLabels: () => void
  toggleImages: () => void
  togglePanel: () => void
  selectPlacement: (id: string | null) => void
  setScreen: (screen: 'home' | 'editor') => void
  setEditorMode: (mode: 'manual' | 'ai') => void
}

export const useUIStore = create<UIState>((set) => ({
  viewMode: '3d',
  showLabels: false,
  showImages: false,
  panelOpen: true,
  selectedPlacementId: null,
  activeScreen: 'home',
  editorMode: 'manual',

  setViewMode: (viewMode) => set({ viewMode }),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleImages: () => set((s) => ({ showImages: !s.showImages })),
  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  selectPlacement: (id) => set((s) => ({
    selectedPlacementId: id,
    panelOpen: id !== null || s.panelOpen,
  })),
  setScreen: (screen) => set({ activeScreen: screen }),
  setEditorMode: (mode) => set({ editorMode: mode }),
}))
