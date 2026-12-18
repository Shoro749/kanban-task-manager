import { useContext } from 'react'
import { BoardFiltersContext } from '../context/boardFiltersContext'

export function useBoardFilters() {
  const context = useContext(BoardFiltersContext)
  if (!context) {
    throw new Error('useBoardFilters must be used within a BoardFiltersProvider.')
  }
  return context
}
