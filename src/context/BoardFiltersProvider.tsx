import { useReducer, type ReactNode } from 'react'
import {
  BoardFiltersContext,
  boardFiltersReducer,
  initialBoardFilters,
  type BoardFiltersContextValue,
} from './boardFiltersContext'

export function BoardFiltersProvider({ children }: { children: ReactNode }) {
  const [filters, dispatch] = useReducer(boardFiltersReducer, initialBoardFilters)

  const value: BoardFiltersContextValue = {
    filters,
    setSearch: (value) => dispatch({ type: 'search-changed', value }),
    setPriority: (value) => dispatch({ type: 'priority-changed', value }),
    clearFilters: () => dispatch({ type: 'filters-cleared' }),
  }

  return <BoardFiltersContext.Provider value={value}>{children}</BoardFiltersContext.Provider>
}
