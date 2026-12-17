function BoardToolbar() {
  return (
    <div className="board-toolbar">
      <div className="view-tabs" aria-label="Board view">
        <button className="view-tab active" type="button">
          <span className="tab-board-icon" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          Board
        </button>
        <button className="view-tab" type="button">
          <span className="tab-list-icon" aria-hidden="true">
            ☷
          </span>
          List
        </button>
      </div>
      <div className="toolbar-filters">
        <button className="filter-button" type="button">
          <span className="filter-sliders" aria-hidden="true">
            ☷
          </span>
          Filter
        </button>
        <button className="filter-button" type="button">
          <span className="sort-icon" aria-hidden="true">
            ↕
          </span>
          Sort
        </button>
        <span className="toolbar-divider" />
        <button
          className="icon-button more-button"
          type="button"
          aria-label="More board options"
          title="More options"
        >
          ···
        </button>
      </div>
    </div>
  )
}

export default BoardToolbar
