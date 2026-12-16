import { useState } from 'react'
import { useParams } from 'react-router'
import BoardToolbar from '../components/BoardToolbar'
import TaskColumn from '../components/TaskColumn'
import TaskForm from '../components/TaskForm'
import { boards } from '../data/boards'
import { initialTasksByBoard, taskColumns } from '../data/tasks'
import type { Board } from '../types/board'
import type { Task, TaskDraft, TaskStatus } from '../types/task'
import NotFoundPage from './NotFoundPage'

function BoardWorkspace({ board }: { board: Board }) {
  const [tasks, setTasks] = useState<Task[]>(() => [...(initialTasksByBoard[board.id] ?? [])])
  const [isFormOpen, setIsFormOpen] = useState(false)

  function changeTaskStatus(taskId: string, status: TaskStatus) {
    setTasks((currentTasks) => currentTasks.map((task) => task.id === taskId ? { ...task, status } : task))
  }

  function deleteTask(taskId: string) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
  }

  function createTask(draft: TaskDraft) {
    setTasks((currentTasks) => [...currentTasks, { ...draft, id: crypto.randomUUID() }])
    setIsFormOpen(false)
  }

  return (
    <>
      <div className="board-content" id="board">
        <section className="board-intro">
          <div>
            <div className="board-kicker"><span className="board-kicker-dot" /> {board.teamLabel} <span className="board-kicker-divider">·</span> UPDATED JUST NOW</div>
            <h1>{board.name}<span className="title-period">.</span></h1>
            <p>{board.description}</p>
          </div>
          <div className="board-actions">
            <div className="avatar-stack" aria-label="Board members: Alex, Jamie, Taylor">
              <span className="stack-avatar avatar-one">AM</span>
              <span className="stack-avatar avatar-two">JL</span>
              <span className="stack-avatar avatar-three">TK</span>
              <span className="stack-more">+2</span>
            </div>
            <button className="button-primary new-task-button" type="button" onClick={() => setIsFormOpen(true)}>
              <span aria-hidden="true">+</span> New task
            </button>
          </div>
        </section>

        <BoardToolbar />

        <div className="board-columns" id="task-columns">
          {taskColumns.map((column) => (
            <TaskColumn
              key={column.id}
              column={column}
              tasks={tasks.filter((task) => task.status === column.id)}
              onStatusChange={changeTaskStatus}
              onDelete={deleteTask}
              onAddTask={() => setIsFormOpen(true)}
            />
          ))}
        </div>
        <footer className="board-footer"><span className="footer-status-dot" /> All changes saved <span className="footer-separator">·</span> {tasks.length} tasks in this board</footer>
      </div>
      {isFormOpen && <TaskForm boardName={board.name} onClose={() => setIsFormOpen(false)} onCreate={createTask} />}
    </>
  )
}

function BoardPage() {
  const { boardId } = useParams<{ boardId: string }>()
  const board = boards.find((item) => item.id === boardId)

  if (!board) return <NotFoundPage />

  return <BoardWorkspace key={board.id} board={board} />
}

export default BoardPage