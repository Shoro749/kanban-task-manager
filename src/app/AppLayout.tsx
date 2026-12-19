import { Link, Outlet, useLocation } from 'react-router'
import Sidebar from '../components/Sidebar'
import { useBoardStore } from '../stores/boardStore'

function AppLayout() {
  const { pathname } = useLocation()
  const boards = useBoardStore((state) => state.boards)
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
