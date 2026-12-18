import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { fetchTodos, todosQueryKey } from '../api/tasks'
import { boards } from '../data/boards'

function OverviewPage() {
  const tasksQuery = useQuery({
    queryKey: todosQueryKey,
    queryFn: ({ signal }) => fetchTodos(signal),
  })
  const taskCount = tasksQuery.data?.length

  return (
    <div className="board-content overview-content">
      <section className="board-intro">
        <div>
          <div className="board-kicker">
            <span className="board-kicker-dot" /> NORTHSTAR STUDIO{' '}
            <span className="board-kicker-divider">·</span> WORKSPACE
          </div>
          <h1>
            Overview<span className="title-period">.</span>
          </h1>
          <p>Your projects, all moving forward.</p>
        </div>
      </section>

      <section className="overview-section" aria-labelledby="your-boards-title">
        <div className="overview-section-heading">
          <div>
            <span className="eyebrow">Workspace</span>
            <h2 id="your-boards-title">Your boards</h2>
          </div>
          <span className="overview-board-count">{boards.length} boards</span>
        </div>
        <div className="overview-board-list">
          {boards.map((board) => {
            return (
              <Link className="overview-board-row" key={board.id} to={`/boards/${board.id}`}>
                <span className={`overview-board-mark ${board.tone}`} />
                <span className="overview-board-info">
                  <strong>{board.name}</strong>
                  <small>{board.description}</small>
                </span>
                <span className="overview-task-count">
                  {taskCount === undefined
                    ? tasksQuery.isError
                      ? 'Unavailable'
                      : 'Loading...'
                    : `${taskCount} shared tasks`}
                </span>
                <span className="overview-board-arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default OverviewPage
