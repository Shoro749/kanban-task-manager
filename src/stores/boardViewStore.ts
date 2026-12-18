import { create } from 'zustand'

export type BoardViewMode = 'board' | 'list'

type BoardViewStore = {
  viewMode: BoardViewMode
  setViewMode: (viewMode: BoardViewMode) => void
}

export const useBoardViewStore = create<BoardViewStore>((set) => ({
  viewMode: 'board',
  setViewMode: (viewMode) => set({ viewMode }),
}))
