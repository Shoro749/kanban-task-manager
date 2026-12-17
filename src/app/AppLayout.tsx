import { Link, Outlet, useLocation } from 'react-router'
import { boards } from '../data/boards'
import Sidebar from '../components/Sidebar'

function AppLayout() {
  const { pathname } = useLocation()
  const selectedBoard = boards.find((board) => pathname === `/boards/${board.id}`)

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <Link to="/">Boards</Link>
            <span className="breadcrumb-divider">/</span>
            <strong>{selectedBoard?.name ?? (pathname === '/' ? 'Overview' : 'Not found')}</strong>
          </div>
          <div className="topbar-actions">
            <button
              className="icon-button search-button"
              type="button"
              aria-label="Search"
              title="Search"
            >
              <span className="search-icon" />
            </button>
            <button
              className="icon-button notification-button"
              type="button"
              aria-label="Notifications"
              title="Notifications"
            >
              <span className="bell-icon">♧</span>
              <span className="notification-dot" />
            </button>
            <span className="topbar-divider" />
            <span className="topbar-avatar" aria-label="Alex Morgan">
              AM
            </span>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
