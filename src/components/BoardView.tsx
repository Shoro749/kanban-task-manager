import BoardToolbar from './BoardToolbar'
import TaskCard from './TaskCard'
import TaskColumn from './TaskColumn'
import TaskForm from './TaskForm'
import { taskColumns } from '../data/tasks'
import { useBoardViewStore } from '../stores/boardViewStore'
import type { Board } from '../types/board'
import type { Task, TaskDraft, TaskStatus } from '../types/task'
import type { UserSummary } from '../types/user'

type BoardViewProps = {
  board: Board
  tasks: Task[]
  totalTaskCount: number
  emptyMessage: string
  users: UserSummary[]
  isLoading: boolean
  loadError: string | null
  mutationError: string | null
  isSubmitting: boolean
  isFormOpen: boolean
  editingTask: Task | null
  returnFocusTarget: HTMLElement | null
  onRetry: () => void
  onCreateTask: (trigger: HTMLElement) => void
  onEditTask: (task: Task, trigger: HTMLElement) => void
  onDeleteTask: (taskId: string) => void
  onStatusChange: (taskId: string, status: TaskStatus) => void
  onCloseForm: () => void
  onSaveTask: (draft: TaskDraft) => Promise<void>
}

type BoardTaskDisplayProps = Pick<
  BoardViewProps,
  'tasks' | 'onStatusChange' | 'onDeleteTask' | 'onEditTask' | 'onCreateTask'
>

function BoardTaskDisplay({
  tasks,
  onStatusChange,
  onDeleteTask,
  onEditTask,
  onCreateTask,
}: BoardTaskDisplayProps) {
  const viewMode = useBoardViewStore((state) => state.viewMode)

  if (viewMode === 'board') {
    return (
      <div className="board-columns" id="task-columns">
        {taskColumns.map((column) => (
          <TaskColumn
            key={column.id}
            column={column}
            tasks={tasks.filter((task) => task.status === column.id)}
            onStatusChange={onStatusChange}
            onDelete={onDeleteTask}
            onEdit={onEditTask}
            onAddTask={onCreateTask}
          />
        ))}
      </div>
    )
  }

  return (
    <section className="board-list-mode" id="task-columns" aria-label="Tasks list">
      <div className="board-list-heading" aria-hidden="true">
        <span>Priority</span>
        <span>Task</span>
        <span>Description</span>
        <span>Assignee</span>
        <span>Status</span>
        <span />
      </div>
      <div className="board-list-items">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onStatusChange={onStatusChange}
            onDelete={onDeleteTask}
            onEdit={onEditTask}
            isListView
          />
        ))}
      </div>
    </section>
  )
}

function BoardView({
  board,
  tasks,
  totalTaskCount,
  emptyMessage,
  users,
  isLoading,
  loadError,
  mutationError,
  isSubmitting,
  isFormOpen,
  editingTask,
  returnFocusTarget,
  onRetry,
  onCreateTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onCloseForm,
  onSaveTask,
}: BoardViewProps) {
  return (
    <>
      <div className="board-content" id="board">
        <section className="board-intro">
          <div>
            <div className="board-kicker">
              <span className="board-kicker-dot" /> {board.teamLabel}{' '}
              <span className="board-kicker-divider">·</span> UPDATED JUST NOW
            </div>
            <h1>
              {board.name}
              <span className="title-period">.</span>
            </h1>
            <p>{board.description}</p>
          </div>
          <div className="board-actions">
            {/* <div className="avatar-stack" aria-label="Board members: Alex, Jamie, Taylor">
              <span className="stack-avatar avatar-one">AM</span>
              <span className="stack-avatar avatar-two">JL</span>
              <span className="stack-avatar avatar-three">TK</span>
              <span className="stack-more">+2</span>
            </div> */}
            <button
              className="button-primary new-task-button"
              type="button"
              onClick={(event) => onCreateTask(event.currentTarget)}
              disabled={users.length === 0}
            >
              <span aria-hidden="true">+</span> New task
            </button>
          </div>
        </section>

        <BoardToolbar />

        {isLoading ? (
          <div className="board-state" role="status">
            Loading tasks and users...
          </div>
        ) : loadError ? (
          <div className="board-state board-error" role="alert">
            <p>{loadError}</p>
            <button className="button-secondary" type="button" onClick={onRetry}>
              Try again
            </button>
          </div>
        ) : (
          <>
            {tasks.length === 0 && (
              <div className="board-state" role="status">
                {emptyMessage}
              </div>
            )}
            {mutationError && (
              <div className="board-state board-error" role="alert">
                {mutationError}
              </div>
            )}
            <BoardTaskDisplay
              tasks={tasks}
              onStatusChange={onStatusChange}
              onDeleteTask={onDeleteTask}
              onEditTask={onEditTask}
              onCreateTask={onCreateTask}
            />
            {tasks.length > 0 && (
              <footer className="board-footer">
                <span className="footer-status-dot" />
                {board.source === 'local'
                  ? 'Saved on this device'
                  : 'Changes are session-only'}{' '}
                <span className="footer-separator">·</span> {totalTaskCount} tasks in this board
              </footer>
            )}
          </>
        )}
      </div>
      {isFormOpen && (
        <TaskForm
          key={editingTask?.id ?? 'new-task'}
          boardName={board.name}
          users={users}
          initialTask={editingTask ?? undefined}
          returnFocusTarget={returnFocusTarget}
          isSubmitting={isSubmitting}
          submitError={mutationError}
          onClose={onCloseForm}
          onSave={onSaveTask}
        />
      )}
    </>
  )
}

export default BoardView
