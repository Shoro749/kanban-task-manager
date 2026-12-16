import type { Task, TaskStatus } from '../types/task'
import { taskColumns } from '../data/tasks'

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
          {taskColumns.map((column) => <option key={column.id} value={column.id}>{column.label}</option>)}
        </select>
      </div>
    </article>
  )
}

export default TaskCard