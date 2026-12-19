import type { Task, TaskColumnDefinition, TaskStatus } from '../types/task'
import TaskCard from './TaskCard'

type TaskColumnProps = {
  column: TaskColumnDefinition
  tasks: Task[]
  onStatusChange: (taskId: string, status: TaskStatus) => void
  onDelete: (taskId: string) => void
  onEdit: (task: Task, trigger: HTMLElement) => void
  onAddTask: (trigger: HTMLElement) => void
}

function TaskColumn({
  column,
  tasks,
  onStatusChange,
  onDelete,
  onEdit,
  onAddTask,
}: TaskColumnProps) {
  return (
    <section className="board-column" aria-labelledby={`column-${column.id}`}>
      <div className="column-heading">
        <div className="column-title-group">
          <span className={`column-indicator ${column.tone}`} />
          <h2 id={`column-${column.id}`}>{column.label}</h2>
          <span className="column-count">{tasks.length}</span>
        </div>
        {/* <button
          className="icon-button column-menu"
          type="button"
          aria-label={`${column.label} options`}
          title="Column options"
        >
          ···
        </button> */}
      </div>
      <div className="task-list">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))}
        {tasks.length === 0 && <p className="empty-column">Nothing here yet</p>}
        <button
          className="add-task-inline"
          type="button"
          onClick={(event) => onAddTask(event.currentTarget)}
        >
          <span aria-hidden="true">+</span> Add task
        </button>
      </div>
    </section>
  )
}

export default TaskColumn
