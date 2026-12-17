import { useState, type FormEvent } from 'react'
import { taskColumns } from '../data/tasks'
import { isTaskPriority, isTaskStatus } from '../api/tasks'
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '../types/task'
import type { UserSummary } from '../types/user'

type TaskFormProps = {
  boardName: string
  users: UserSummary[]
  initialTask?: Task
  isSubmitting: boolean
  submitError: string | null
  onClose: () => void
  onSave: (draft: TaskDraft) => Promise<void>
}

function TaskForm({
  boardName,
  users,
  initialTask,
  isSubmitting,
  submitError,
  onClose,
  onSave,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? '')
  const [description, setDescription] = useState(initialTask?.description ?? '')
  const [priority, setPriority] = useState<TaskPriority>(initialTask?.priority ?? 'Medium')
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status ?? 'todo')
  const [userId, setUserId] = useState(initialTask?.userId ?? users[0]?.id ?? 1)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    await onSave({ title: trimmedTitle, description: description.trim(), priority, status, userId })
  }

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="task-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-dialog-title"
      >
        <div className="dialog-heading">
          <div>
            <span className="eyebrow">{boardName}</span>
            <h2 id="task-dialog-title">{initialTask ? 'Edit task' : 'Create a task'}</h2>
          </div>
          <button
            className="icon-button dialog-close"
            type="button"
            onClick={onClose}
            aria-label="Close form"
          >
            ×
          </button>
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
          <label htmlFor="task-description">
            Description <span>Optional</span>
          </label>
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
              <select
                id="task-priority"
                value={priority}
                onChange={(event) => {
                  if (isTaskPriority(event.target.value)) setPriority(event.target.value)
                }}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                value={status}
                onChange={(event) => {
                  if (isTaskStatus(event.target.value)) setStatus(event.target.value)
                }}
              >
                {taskColumns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="task-assignee">Assignee</label>
              <select
                id="task-assignee"
                value={userId}
                onChange={(event) => setUserId(Number(event.target.value))}
              >
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.firstName} {user.lastName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {submitError && (
            <p className="form-error" role="alert">
              {submitError}
            </p>
          )}
          <div className="form-actions">
            <button className="button-secondary" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button-primary" type="submit" disabled={isSubmitting}>
              <span aria-hidden="true">{initialTask ? '✓' : '+'}</span>
              {isSubmitting ? 'Saving...' : initialTask ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default TaskForm
