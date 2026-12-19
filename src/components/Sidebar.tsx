import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { useBoardStore } from '../stores/boardStore'

function Sidebar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const boards = useBoardStore((state) => state.boards)
  const createBoard = useBoardStore((state) => state.createBoard)
  const renameBoard = useBoardStore((state) => state.renameBoard)
  const deleteBoard = useBoardStore((state) => state.deleteBoard)
  const [isCreating, setIsCreating] = useState(false)
  const [newBoardName, setNewBoardName] = useState('')
  const [editingBoardId, setEditingBoardId] = useState<string | null>(null)
  const [editedBoardName, setEditedBoardName] = useState('')
  const [openMenuBoardId, setOpenMenuBoardId] = useState<string | null>(null)
  const createInputRef = useRef<HTMLInputElement>(null)
  const renameInputRef = useRef<HTMLInputElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isCreating) createInputRef.current?.focus()
  }, [isCreating])

  useEffect(() => {
    if (editingBoardId) renameInputRef.current?.focus()
  }, [editingBoardId])

  useEffect(() => {
    if (openMenuBoardId) {
      menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus()
    }
  }, [openMenuBoardId])

  function submitNewBoard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const boardId = createBoard(newBoardName)
    if (!boardId) return
    setNewBoardName('')
    setIsCreating(false)
    navigate(`/boards/${boardId}`)
  }

  function submitRename(event: FormEvent<HTMLFormElement>, boardId: string) {
    event.preventDefault()
    if (editedBoardName.trim()) renameBoard(boardId, editedBoardName)
    setEditingBoardId(null)
    setEditedBoardName('')
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      setOpenMenuBoardId(null)
      menuButtonRef.current?.focus()
      return
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const menuItems = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'),
    )
    const currentIndex = menuItems.indexOf(document.activeElement as HTMLButtonElement)
    const nextIndex =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? menuItems.length - 1
          : (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + menuItems.length) %
            menuItems.length
    menuItems[nextIndex]?.focus()
  }

  function removeBoard(boardId: string, boardName: string) {
    if (boards.length <= 1) return
    if (!window.confirm(`Delete “${boardName}” and all of its tasks?`)) return

    const wasCurrentBoard = pathname === `/boards/${boardId}`
    deleteBoard(boardId)
    setOpenMenuBoardId(null)
    if (wasCurrentBoard) {
      const nextBoard = boards.find((board) => board.id !== boardId)
      if (nextBoard) navigate(`/boards/${nextBoard.id}`)
    }
  }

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
          to={`/boards/${boards[0]?.id ?? ''}`}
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
            aria-expanded={isCreating}
            onClick={() => {
              setIsCreating(true)
              setOpenMenuBoardId(null)
            }}
          >
            +
          </button>
        </div>
        {isCreating && (
          <form
            className="board-inline-form"
            onSubmit={submitNewBoard}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setIsCreating(false)
                setNewBoardName('')
              }
            }}
          >
            <span className="board-link-dot mint" aria-hidden="true" />
            <input
              ref={createInputRef}
              aria-label="New board name"
              maxLength={60}
              value={newBoardName}
              onChange={(event) => setNewBoardName(event.target.value)}
              placeholder="Board name"
            />
          </form>
        )}
        {boards.map((board) => (
          <div className="board-link-row" key={board.id}>
            {editingBoardId === board.id ? (
              <form
                className="board-inline-form"
                onSubmit={(event) => submitRename(event, board.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setEditingBoardId(null)
                    setEditedBoardName('')
                  }
                }}
              >
                <span className={`board-link-dot ${board.tone}`} aria-hidden="true" />
                <input
                  ref={renameInputRef}
                  aria-label={`Rename ${board.name}`}
                  maxLength={60}
                  value={editedBoardName}
                  onChange={(event) => setEditedBoardName(event.target.value)}
                />
              </form>
            ) : (
              <>
                <NavLink
                  className={({ isActive }) => `board-link${isActive ? ' selected' : ''}`}
                  to={`/boards/${board.id}`}
                >
                  <span className={`board-link-dot ${board.tone}`} />
                  <span className="board-link-name">{board.name}</span>
                </NavLink>
                <button
                  ref={openMenuBoardId === board.id ? menuButtonRef : null}
                  className="icon-button board-menu-trigger"
                  type="button"
                  aria-label={`Options for ${board.name}`}
                  aria-haspopup="menu"
                  aria-controls={`board-menu-${board.id}`}
                  aria-expanded={openMenuBoardId === board.id}
                  onClick={() =>
                    setOpenMenuBoardId((current) => (current === board.id ? null : board.id))
                  }
                >
                  ···
                </button>
                {openMenuBoardId === board.id && (
                  <div
                    ref={menuRef}
                    className="board-context-menu"
                    id={`board-menu-${board.id}`}
                    role="menu"
                    onKeyDown={handleMenuKeyDown}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setEditedBoardName(board.name)
                        setEditingBoardId(board.id)
                        setOpenMenuBoardId(null)
                      }}
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      disabled={boards.length <= 1}
                      onClick={() => removeBoard(board.id, board.name)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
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
