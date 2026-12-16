import { Link } from 'react-router'
import { boards } from '../data/boards'
import { initialTasksByBoard } from '../data/tasks'

function OverviewPage() {
  return (
    <div className="board-content overview-content">
      <section className="board-intro">
        <div>
          <div className="board-kicker"><span className="board-kicker-dot" /> NORTHSTAR STUDIO <span className="board-kicker-divider">·</span> WORKSPACE</div>
          <h1>Overview<span className="title-period">.</span></h1>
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
            const taskCount = initialTasksByBoard[board.id]?.length ?? 0
            return (
              <Link className="overview-board-row" key={board.id} to={`/boards/${board.id}`}>
                <span className={`overview-board-mark ${board.tone}`} />
                <span className="overview-board-info">
                  <strong>{board.name}</strong>
                  <small>{board.description}</small>
                </span>
                <span className="overview-task-count">{taskCount} tasks</span>
                <span className="overview-board-arrow" aria-hidden="true">↗</span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default OverviewPage