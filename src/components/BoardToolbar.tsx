import { isTaskPriority } from '../api/tasks'
import { useBoardFilters } from '../hooks/useBoardFilters'
import { useBoardViewStore } from '../stores/boardViewStore'

function BoardToolbar() {
  const { filters, setSearch, setPriority, clearFilters } = useBoardFilters()
  const viewMode = useBoardViewStore((state) => state.viewMode)
  const setViewMode = useBoardViewStore((state) => state.setViewMode)

  return (
    <div className="board-toolbar">
      <div className="view-tabs" aria-label="Board view">
        <button
          className={`view-tab${viewMode === 'board' ? ' active' : ''}`}
          type="button"
          aria-pressed={viewMode === 'board'}
          onClick={() => setViewMode('board')}
        >
          <span className="tab-board-icon" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          Board
        </button>
        <button
          className={`view-tab${viewMode === 'list' ? ' active' : ''}`}
          type="button"
          aria-pressed={viewMode === 'list'}
          onClick={() => setViewMode('list')}
        >
          <span className="tab-list-icon" aria-hidden="true">
            ☷
          </span>
          List
        </button>
      </div>
      <div className="toolbar-filters">
        <label className="board-search">
          <span className="sr-only">Search tasks by title</span>
          <input
            type="search"
            value={filters.search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks"
          />
        </label>
        <label className="priority-filter">
          <span className="filter-sliders" aria-hidden="true">
            ☷
          </span>
          <span className="sr-only">Filter by priority</span>
          <select
            className="filter-button"
            value={filters.priority}
            onChange={(event) => {
              if (event.target.value === 'all' || isTaskPriority(event.target.value)) {
                setPriority(event.target.value)
              }
            }}
          >
            <option value="all">All priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </label>
        {(filters.search || filters.priority !== 'all') && (
          <button className="filter-button clear-filters" type="button" onClick={clearFilters}>
            Clear
          </button>
        )}
        {/* <button className="filter-button" type="button">
          <span className="sort-icon" aria-hidden="true">
            ↕
          </span>
          Sort
        </button> */}
        {/* <span className="toolbar-divider" />
        <button
          className="icon-button more-button"
          type="button"
          aria-label="More board options"
          title="More options"
        >
          ···
        </button> */}
      </div>
    </div>
  )
}

export default BoardToolbar
