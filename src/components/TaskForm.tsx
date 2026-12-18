import { useEffect, useRef, type KeyboardEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { taskColumns } from '../data/tasks'
import type { Task, TaskDraft } from '../types/task'
import type { UserSummary } from '../types/user'
import { taskFormSchema, type TaskFormValues } from '../schemas/taskFormSchema'

type TaskFormProps = {
  boardName: string
  users: UserSummary[]
  initialTask?: Task
  returnFocusTarget: HTMLElement | null
  isSubmitting: boolean
  submitError: string | null
  onClose: () => void
  onSave: (draft: TaskDraft) => Promise<void>
}

function TaskForm({
  boardName,
  users,
  initialTask,
  returnFocusTarget,
  isSubmitting,
  submitError,
  onClose,
  onSave,
}: TaskFormProps) {
  const dialogRef = useRef<HTMLElement>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: initialTask?.title ?? '',
      description: initialTask?.description ?? '',
      priority: initialTask?.priority ?? 'Medium',
      status: initialTask?.status ?? 'todo',
      userId: initialTask?.userId ?? users[0]?.id ?? 1,
    },
  })

  async function submitTask(values: TaskFormValues) {
    await onSave(values).catch(() => undefined)
  }

  useEffect(() => {
    return () => {
      returnFocusTarget?.focus()
    }
  }, [returnFocusTarget])

  function handleDialogKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }

    if (event.key !== 'Tab') return

    const focusableElements = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])',
      ),
    )
    const firstElement = focusableElements[0]
    const lastElement = focusableElements.at(-1)

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault()
      lastElement?.focus()
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault()
      firstElement?.focus()
    }
  }

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={dialogRef}
        className="task-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-dialog-title"
        onKeyDown={handleDialogKeyDown}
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
        <form className="task-form" noValidate onSubmit={handleSubmit(submitTask)}>
          <label htmlFor="task-title">Task name</label>
          <input
            autoFocus
            id="task-title"
            {...register('title')}
            placeholder="e.g. Prepare launch checklist"
            maxLength={100}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
          />
          {errors.title && (
            <p className="form-error" id="task-title-error" role="alert">
              {errors.title.message}
            </p>
          )}
          <label htmlFor="task-description">
            Description <span>Optional</span>
          </label>
          <textarea
            id="task-description"
            {...register('description')}
            placeholder="Add a few details about this task..."
            rows={3}
            maxLength={300}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'task-description-error' : undefined}
          />
          {errors.description && (
            <p className="form-error" id="task-description-error" role="alert">
              {errors.description.message}
            </p>
          )}
          <div className="form-selects">
            <div className="form-field">
              <label htmlFor="task-priority">Priority</label>
              <select id="task-priority" {...register('priority')}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="task-status">Status</label>
              <select id="task-status" {...register('status')}>
                {taskColumns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="task-assignee">Assignee</label>
              <select id="task-assignee" {...register('userId', { valueAsNumber: true })}>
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
