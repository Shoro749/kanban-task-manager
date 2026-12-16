import { useState, type FormEvent } from 'react'

type TaskStatus = 'todo' | 'in-progress' | 'done'
type TaskPriority = 'Low' | 'Medium' | 'High'

type Task = {
  id: string
  title: string
  description: string
  priority: TaskPriority
  status: TaskStatus
}

type TaskDraft = Omit<Task, 'id'>

const columns: { id: TaskStatus; label: string; tone: string }[] = [
  { id: 'todo', label: 'To Do', tone: 'amber' },
  { id: 'in-progress', label: 'In Progress', tone: 'blue' },
  { id: 'done', label: 'Done', tone: 'green' },
]

const initialTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Map the onboarding journey',
    description: 'Outline the first-run experience from signup to first value.',
    priority: 'High',
    status: 'todo',
  },
  {
    id: 'task-2',
    title: 'Collect customer feedback',
    description: 'Review notes from the latest five customer interviews.',
    priority: 'Medium',
    status: 'todo',
  },
  {
    id: 'task-3',
    title: 'Build the component library',
    description: 'Create reusable buttons, fields, and navigation elements.',
    priority: 'High',
    status: 'in-progress',
  },
  {
    id: 'task-4',
    title: 'Draft launch announcement',
    description: 'Prepare a short product update for the community channel.',
    priority: 'Low',
    status: 'in-progress',
  },
  {
    id: 'task-5',
    title: 'Set up project workspace',
    description: 'Create the shared space and invite the core team.',
    priority: 'Low',
    status: 'done',
  },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <a className="brand" href="#board" aria-label="Orbit workspace home">
        <span className="brand-mark" aria-hidden="true">o</span>
        <span>orbit<span className="brand-period">.</span></span>
      </a>

      <div className="workspace-switcher">
        <span className="workspace-avatar">N</span>
        <span className="workspace-copy">
          <span className="eyebrow">Workspace</span>
          <strong>Northstar Studio</strong>
        </span>
        <span className="switcher-chevron" aria-hidden="true">⌄</span>
      </div>

      <nav className="primary-nav" aria-label="Main navigation">
        <span className="nav-label">Workspace</span>
        <a className="nav-link" href="#board">
          <span className="nav-icon grid-icon" aria-hidden="true"><i /><i /><i /><i /></span>
          Overview
        </a>
        <a className="nav-link active" href="#board" aria-current="page">
          <span className="nav-icon board-icon" aria-hidden="true"><i /><i /><i /></span>
          My boards
          <span className="nav-count">3</span>
        </a>
        <a className="nav-link" href="#task-columns">
          <span className="nav-icon inbox-icon" aria-hidden="true">↘</span>
          Inbox
          <span className="inbox-dot" aria-label="1 unread item" />
        </a>
      </nav>

      <div className="sidebar-section">
        <div className="sidebar-section-heading">
          <span className="nav-label">Your boards</span>
          <button className="icon-button sidebar-add" type="button" aria-label="Add a board" title="Add a board">+</button>
        </div>
        <a className="board-link selected" href="#board"><span className="board-link-dot mint" />Product launch</a>
        <a className="board-link" href="#board"><span className="board-link-dot coral" />Website refresh</a>
        <a className="board-link" href="#board"><span className="board-link-dot violet" />Content calendar</a>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <span className="help-mark">?</span>
          <span><strong>Need a hand?</strong><small>Visit the help center</small></span>
          <span className="help-arrow" aria-hidden="true">↗</span>
        </div>
        <button className="profile-button" type="button">
          <span className="profile-avatar">AM</span>
          <span className="profile-copy"><strong>Alex Morgan</strong><small>Free plan</small></span>
          <span className="profile-menu" aria-hidden="true">···</span>
        </button>
      </div>
    </aside>
  )
}

type TaskCardProps = {
  task: Task
  onStatusChange: (taskId: string, status: TaskStatus) => void
  onDelete: (taskId: string) => void
}

function TaskCard({ task, onStatusChange, onDelete }: TaskCardProps) {
  return (
    <article className="task-card">
      <div className="task-card-topline">
        <span className={`priority priority-${task.priority.toLowerCase()}`}>
          <span className="priority-mark" aria-hidden="true" />{task.priority}
        </span>
        <button
          className="icon-button delete-task"
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete ${task.title}`}
          title="Delete task"
        >
          ×
        </button>
      </div>
      <h3>{task.title}</h3>
      <p className="task-description">{task.description}</p>
      <div className="task-card-footer">
        <span className="task-owner"><span className="owner-avatar">AM</span>Alex Morgan</span>
        <label className="sr-only" htmlFor={`status-${task.id}`}>Status for {task.title}</label>
        <select
          className="status-select"
          id={`status-${task.id}`}
          value={task.status}
          onChange={(event) => onStatusChange(task.id, event.target.value as TaskStatus)}
        >
          {columns.map((column) => <option key={column.id} value={column.id}>{column.label}</option>)}
        </select>
      </div>
    </article>
  )
}

type TaskColumnProps = {
  column: (typeof columns)[number]
  tasks: Task[]
  onStatusChange: TaskCardProps['onStatusChange']
  onDelete: TaskCardProps['onDelete']
  onAddTask: () => void
}

function TaskColumn({ column, tasks, onStatusChange, onDelete, onAddTask }: TaskColumnProps) {
  return (
    <section className="board-column" aria-labelledby={`column-${column.id}`}>
      <div className="column-heading">
        <div className="column-title-group">
          <span className={`column-indicator ${column.tone}`} />
          <h2 id={`column-${column.id}`}>{column.label}</h2>
          <span className="column-count">{tasks.length}</span>
        </div>
        <button className="icon-button column-menu" type="button" aria-label={`${column.label} options`} title="Column options">···</button>
      </div>
      <div className="task-list">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onStatusChange={onStatusChange} onDelete={onDelete} />
        ))}
        {tasks.length === 0 && <p className="empty-column">Nothing here yet</p>}
        <button className="add-task-inline" type="button" onClick={onAddTask}>
          <span aria-hidden="true">+</span> Add task
        </button>
      </div>
    </section>
  )
}

type TaskFormProps = {
  onClose: () => void
  onCreate: (draft: TaskDraft) => void
}

function TaskForm({ onClose, onCreate }: TaskFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('Medium')
  const [status, setStatus] = useState<TaskStatus>('todo')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    onCreate({ title: trimmedTitle, description: description.trim(), priority, status })
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="task-dialog" role="dialog" aria-modal="true" aria-labelledby="task-dialog-title">
        <div className="dialog-heading">
          <div>
            <span className="eyebrow">Product launch</span>
            <h2 id="task-dialog-title">Create a task</h2>
          </div>
          <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Close form">×</button>
        </div>
        <form className="task-form" onSubmit={handleSubmit}>
          <label htmlFor="task-title">Task name</label>
          <input
            autoFocus
            id="task-title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Prepare launch checklist"
            required
            maxLength={100}
          />
          <label htmlFor="task-description">Description <span>Optional</span></label>
          <textarea
            id="task-description"
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a few details about this task..."
            rows={3}
            maxLength={300}
          />
          <div className="form-selects">
            <div className="form-field">
              <label htmlFor="task-priority">Priority</label>
              <select id="task-priority" value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="task-status">Status</label>
              <select id="task-status" value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)}>
                {columns.map((column) => <option key={column.id} value={column.id}>{column.label}</option>)}
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button className="button-secondary" type="button" onClick={onClose}>Cancel</button>
            <button className="button-primary" type="submit"><span aria-hidden="true">+</span> Create task</button>
          </div>
        </form>
      </section>
    </div>
  )
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [isFormOpen, setIsFormOpen] = useState(false)

  function changeTaskStatus(taskId: string, status: TaskStatus) {
    setTasks((currentTasks) => currentTasks.map((task) => task.id === taskId ? { ...task, status } : task))
  }

  function deleteTask(taskId: string) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
  }

  function createTask(draft: TaskDraft) {
    setTasks((currentTasks) => [...currentTasks, { ...draft, id: `task-${Date.now()}` }])
    setIsFormOpen(false)
  }

  return (
    <div className="app-shell" id="board">
      <Sidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Boards</span><span className="breadcrumb-divider">/</span><strong>Product launch</strong></div>
          <div className="topbar-actions">
            <button className="icon-button search-button" type="button" aria-label="Search" title="Search"><span className="search-icon" /></button>
            <button className="icon-button notification-button" type="button" aria-label="Notifications" title="Notifications"><span className="bell-icon">♧</span><span className="notification-dot" /></button>
            <span className="topbar-divider" />
            <span className="topbar-avatar" aria-label="Alex Morgan">AM</span>
          </div>
        </header>

        <div className="board-content">
          <section className="board-intro">
            <div>
              <div className="board-kicker"><span className="board-kicker-dot" /> PRODUCT TEAM <span className="board-kicker-divider">·</span> UPDATED JUST NOW</div>
              <h1>Product launch<span className="title-period">.</span></h1>
              <p>Plan, track, and ship something great together.</p>
            </div>
            <div className="board-actions">
              <div className="avatar-stack" aria-label="Board members: Alex, Jamie, Taylor">
                <span className="stack-avatar avatar-one">AM</span>
                <span className="stack-avatar avatar-two">JL</span>
                <span className="stack-avatar avatar-three">TK</span>
                <span className="stack-more">+2</span>
              </div>
              <button className="button-primary new-task-button" type="button" onClick={() => setIsFormOpen(true)}>
                <span aria-hidden="true">+</span> New task
              </button>
            </div>
          </section>

          <div className="board-toolbar">
            <div className="view-tabs" aria-label="Board view">
              <button className="view-tab active" type="button"><span className="tab-board-icon" aria-hidden="true"><i /><i /><i /></span>Board</button>
              <button className="view-tab" type="button"><span className="tab-list-icon" aria-hidden="true">☷</span>List</button>
            </div>
            <div className="toolbar-filters">
              <button className="filter-button" type="button"><span className="filter-sliders" aria-hidden="true">☷</span>Filter</button>
              <button className="filter-button" type="button"><span className="sort-icon" aria-hidden="true">↕</span>Sort</button>
              <span className="toolbar-divider" />
              <button className="icon-button more-button" type="button" aria-label="More board options" title="More options">···</button>
            </div>
          </div>

          <div className="board-columns" id="task-columns">
            {columns.map((column) => (
              <TaskColumn
                key={column.id}
                column={column}
                tasks={tasks.filter((task) => task.status === column.id)}
                onStatusChange={changeTaskStatus}
                onDelete={deleteTask}
                onAddTask={() => setIsFormOpen(true)}
              />
            ))}
          </div>
          <footer className="board-footer"><span className="footer-status-dot" /> All changes saved <span className="footer-separator">·</span> {tasks.length} tasks in this board</footer>
        </div>
      </main>
      {isFormOpen && <TaskForm onClose={() => setIsFormOpen(false)} onCreate={createTask} />}
    </div>
  )
}

export default App
