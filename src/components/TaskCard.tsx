import { memo } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Task, TaskStatus } from '../types/task'
import { taskColumns } from '../data/tasks'
import { isTaskStatus } from '../api/tasks'

type TaskCardProps = {
  task: Task
  onStatusChange: (taskId: string, status: TaskStatus) => void
  onDelete: (taskId: string) => void
  onEdit: (task: Task, trigger: HTMLElement) => void
  isListView?: boolean
}

function TaskCard({ task, onStatusChange, onDelete, onEdit, isListView = false }: TaskCardProps) {
  const navigate = useNavigate()
  const ownerInitials = task.assignee
    ? `${task.assignee.firstName.charAt(0)}${task.assignee.lastName.charAt(0)}`
    : '??'

  return (
    <article
      className={`task-card${isListView ? ' list-task-card' : ''}`}
      title="Double-click to view task details"
      onDoubleClick={(event) => {
        if (event.target instanceof Element && event.target.closest('button, select, a, input')) {
          return
        }
        navigate(`/tasks/${encodeURIComponent(task.id)}`)
      }}
    >
      <div className="task-card-topline">
        <span className={`priority priority-${task.priority.toLowerCase()}`}>
          <span className="priority-mark" aria-hidden="true" />
          {task.priority}
        </span>
        <div className="task-card-actions">
          <button
            className="icon-button edit-task"
            type="button"
            onClick={(event) => onEdit(task, event.currentTarget)}
            aria-label={`Edit ${task.title}`}
            title="Edit task"
          >
            ✎
          </button>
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
      </div>
      <h3>
        <Link
          className="task-title-link"
          to={`/tasks/${encodeURIComponent(task.id)}`}
          title="View task details"
        >
          {task.title}
        </Link>
      </h3>
      <p className="task-description">{task.description}</p>
      <div className="task-card-footer">
        <span className="task-owner">
          <span className="owner-avatar">{ownerInitials}</span>
          {task.assignee ? `${task.assignee.firstName} ${task.assignee.lastName}` : 'Unassigned'}
        </span>
        <label className="sr-only" htmlFor={`status-${task.id}`}>
          Status for {task.title}
        </label>
        <select
          className="status-select"
          id={`status-${task.id}`}
          value={task.status}
          onChange={(event) => {
            if (isTaskStatus(event.target.value)) onStatusChange(task.id, event.target.value)
          }}
        >
          {taskColumns.map((column) => (
            <option key={column.id} value={column.id}>
              {column.label}
            </option>
          ))}
        </select>
      </div>
    </article>
  )
}

export default memo(TaskCard)
