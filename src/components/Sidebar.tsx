import { Link, NavLink, useLocation } from 'react-router'
import { boards } from '../data/boards'

function Sidebar() {
  const { pathname } = useLocation()

  return (
    <aside className="sidebar">
      <Link className="brand" to="/" aria-label="Orbit workspace home">
        <span className="brand-mark" aria-hidden="true">
          o
        </span>
        <span>
          orbit<span className="brand-period">.</span>
        </span>
      </Link>

      <div className="workspace-switcher">
        <span className="workspace-avatar">N</span>
        <span className="workspace-copy">
          <span className="eyebrow">Workspace</span>
          <strong>Northstar Studio</strong>
        </span>
        <span className="switcher-chevron" aria-hidden="true">
          ⌄
        </span>
      </div>

      <nav className="primary-nav" aria-label="Main navigation">
        <span className="nav-label">Workspace</span>
        <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/" end>
          <span className="nav-icon grid-icon" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          Overview
        </NavLink>
        <NavLink
          className={`nav-link${pathname.startsWith('/boards/') ? ' active' : ''}`}
          to={`/boards/${boards[0].id}`}
        >
          <span className="nav-icon board-icon" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          My boards
          <span className="nav-count">{boards.length}</span>
        </NavLink>
        {/* <NavLink className="nav-link" to={`/boards/${boards[0].id}#task-columns`}>
          <span className="nav-icon inbox-icon" aria-hidden="true">
            ↘
          </span>
          Inbox
          <span className="inbox-dot" aria-label="1 unread item" />
        </NavLink> */}
      </nav>

      <div className="sidebar-section">
        <div className="sidebar-section-heading">
          <span className="nav-label">Your boards</span>
          <button
            className="icon-button sidebar-add"
            type="button"
            aria-label="Add a board"
            title="Add a board"
          >
            +
          </button>
        </div>
        {boards.map((board) => (
          <NavLink
            className={({ isActive }) => `board-link${isActive ? ' selected' : ''}`}
            key={board.id}
            to={`/boards/${board.id}`}
          >
            <span className={`board-link-dot ${board.tone}`} />
            {board.name}
          </NavLink>
        ))}
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <span className="help-mark">?</span>
          <span>
            <strong>Need a hand?</strong>
            <small>Visit the help center</small>
          </span>
          <span className="help-arrow" aria-hidden="true">
            ↗
          </span>
        </div>
        <button className="profile-button" type="button">
          <span className="profile-avatar">AM</span>
          <span className="profile-copy">
            <strong>Alex Morgan</strong>
            <small>Free plan</small>
          </span>
          <span className="profile-menu" aria-hidden="true">
            ···
          </span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
