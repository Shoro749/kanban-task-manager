import { createContext } from 'react'
import type { TaskPriority } from '../types/task'

export type BoardFiltersState = {
  search: string
  priority: TaskPriority | 'all'
}

export type BoardFiltersAction =
  | { type: 'search-changed'; value: string }
  | { type: 'priority-changed'; value: TaskPriority | 'all' }
  | { type: 'filters-cleared' }

export type BoardFiltersContextValue = {
  filters: BoardFiltersState
  setSearch: (value: string) => void
  setPriority: (value: TaskPriority | 'all') => void
  clearFilters: () => void
}

export const initialBoardFilters: BoardFiltersState = { search: '', priority: 'all' }

export function boardFiltersReducer(
  state: BoardFiltersState,
  action: BoardFiltersAction,
): BoardFiltersState {
  switch (action.type) {
    case 'search-changed':
      return { ...state, search: action.value }
    case 'priority-changed':
      return { ...state, priority: action.value }
    case 'filters-cleared':
      return initialBoardFilters
  }
}

export const BoardFiltersContext = createContext<BoardFiltersContextValue | null>(null)
