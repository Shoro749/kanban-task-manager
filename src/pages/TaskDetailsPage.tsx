import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/http'
import { fetchTodo, todoQueryKey } from '../api/tasks'

function TaskDetailsPage() {
  const { id = '' } = useParams<{ id: string }>()
  const taskQuery = useQuery({
    queryKey: todoQueryKey(id),
    queryFn: ({ signal }) => fetchTodo(id, signal),
    enabled: Boolean(id),
  })

  return (
    <div className="board-content task-details-content">
      <Link className="task-details-back" to="/">
        <span aria-hidden="true">←</span> Back to overview
      </Link>

      {taskQuery.isPending ? (
        <div className="board-state" role="status">
          Loading task details...
        </div>
      ) : taskQuery.isError ? (
        taskQuery.error instanceof ApiError && taskQuery.error.status === 404 ? (
          <section className="task-details-state" role="status">
            <span className="eyebrow">Task not found</span>
            <h1>This task does not exist.</h1>
            <p>It may have been removed or the link may be incorrect.</p>
          </section>
        ) : (
          <div className="board-state board-error" role="alert">
            <p>{taskQuery.error.message}</p>
            <button
              className="button-secondary"
              type="button"
              onClick={() => void taskQuery.refetch()}
            >
              Try again
            </button>
          </div>
        )
      ) : (
        <>
          <header className="task-details-heading">
            <span className="board-kicker">
              <span className="board-kicker-dot" /> TASK DETAILS
              <span className="board-kicker-divider">·</span> #{taskQuery.data.id}
            </span>
            <h1>{taskQuery.data.title}</h1>
          </header>
          <section className="task-details-information" aria-label="Task information">
            <div className="task-details-field task-details-description">
              <span className="eyebrow">Description</span>
              <p>{taskQuery.data.description || 'No description is available for this task.'}</p>
            </div>
            <div className="task-details-field">
              <span className="eyebrow">Status</span>
              <strong className={`task-details-status is-${taskQuery.data.status}`}>
                {taskQuery.data.status.replace('-', ' ')}
              </strong>
            </div>
            <div className="task-details-field">
              <span className="eyebrow">Priority</span>
              <strong className={`priority priority-${taskQuery.data.priority.toLowerCase()}`}>
                <span className="priority-mark" /> {taskQuery.data.priority}
              </strong>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default TaskDetailsPage
