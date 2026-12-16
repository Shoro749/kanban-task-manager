import { useState, type FormEvent } from 'react'
import { taskColumns } from '../data/tasks'
import type { TaskDraft, TaskPriority, TaskStatus } from '../types/task'

type TaskFormProps = {
  boardName: string
  onClose: () => void
  onCreate: (draft: TaskDraft) => void
}

function TaskForm({ boardName, onClose, onCreate }: TaskFormProps) {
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
            <span className="eyebrow">{boardName}</span>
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
                {taskColumns.map((column) => <option key={column.id} value={column.id}>{column.label}</option>)}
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

export default TaskForm