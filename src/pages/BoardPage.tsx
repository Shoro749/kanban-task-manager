import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router'
import BoardToolbar from '../components/BoardToolbar'
import TaskColumn from '../components/TaskColumn'
import TaskForm from '../components/TaskForm'
import { boards } from '../data/boards'
import { taskColumns } from '../data/tasks'
import { createTodo, deleteTodo, fetchTodos, todosQueryKey, updateTodo } from '../api/tasks'
import { fetchUsers, usersQueryKey } from '../api/users'
import { useBoardFilters } from '../hooks/useBoardFilters'
import type { Board } from '../types/board'
import type { Task, TaskDraft, TaskStatus } from '../types/task'
import NotFoundPage from './NotFoundPage'

function BoardWorkspace({ board }: { board: Board }) {
  const queryClient = useQueryClient()
  const tasksQuery = useQuery({
    queryKey: todosQueryKey,
    queryFn: ({ signal }) => fetchTodos(signal),
  })
  const usersQuery = useQuery({
    queryKey: usersQueryKey,
    queryFn: ({ signal }) => fetchUsers(signal),
  })
  const { filters } = useBoardFilters()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const createMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todosQueryKey }),
  })
  const updateMutation = useMutation({
    mutationFn: ({ id, draft }: { id: string; draft: TaskDraft }) => updateTodo(id, draft),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todosQueryKey }),
  })
  const deleteMutation = useMutation({
    mutationFn: deleteTodo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todosQueryKey }),
  })
  const users = usersQuery.data ?? []
  const usersById = new Map(users.map((user) => [user.id, user]))
  const tasks = (tasksQuery.data ?? []).map((task) => ({
    ...task,
    assignee: usersById.get(task.userId) ?? null,
  }))
  const normalizedSearch = filters.search.trim().toLocaleLowerCase()
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLocaleLowerCase().includes(normalizedSearch)
    const matchesPriority = filters.priority === 'all' || task.priority === filters.priority
    return matchesSearch && matchesPriority
  })
  const isLoading = tasksQuery.isPending || usersQuery.isPending
  const queryError = tasksQuery.error ?? usersQuery.error
  const mutationError = createMutation.error ?? updateMutation.error ?? deleteMutation.error

  function resetMutationErrors() {
    createMutation.reset()
    updateMutation.reset()
    deleteMutation.reset()
  }

  function openCreateForm() {
    resetMutationErrors()
    setEditingTask(null)
    setIsFormOpen(true)
  }

  function openEditForm(task: Task) {
    resetMutationErrors()
    setEditingTask(task)
    setIsFormOpen(true)
  }

  function changeTaskStatus(taskId: string, status: TaskStatus) {
    const task = tasks.find((item) => item.id === taskId)
    if (task) updateMutation.mutate({ id: task.id, draft: toTaskDraft(task, status) })
  }

  function deleteTask(taskId: string) {
    deleteMutation.mutate(taskId)
  }

  async function saveTask(draft: TaskDraft) {
    if (editingTask) await updateMutation.mutateAsync({ id: editingTask.id, draft })
    else await createMutation.mutateAsync(draft)
    setIsFormOpen(false)
    setEditingTask(null)
  }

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
            <div className="avatar-stack" aria-label="Board members: Alex, Jamie, Taylor">
              <span className="stack-avatar avatar-one">AM</span>
              <span className="stack-avatar avatar-two">JL</span>
              <span className="stack-avatar avatar-three">TK</span>
              <span className="stack-more">+2</span>
            </div>
            <button
              className="button-primary new-task-button"
              type="button"
              onClick={openCreateForm}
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
        ) : queryError ? (
          <div className="board-state board-error" role="alert">
            <p>{queryError.message}</p>
            <button
              className="button-secondary"
              type="button"
              onClick={() => {
                void tasksQuery.refetch()
                void usersQuery.refetch()
              }}
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {tasks.length === 0 && (
              <div className="board-state" role="status">
                No tasks yet. Create one to get started.
              </div>
            )}
            {tasks.length > 0 && filteredTasks.length === 0 && (
              <div className="board-state" role="status">
                No tasks match the current search and priority filter.
              </div>
            )}
            {mutationError && (
              <div className="board-state board-error" role="alert">
                {mutationError.message}
              </div>
            )}
            <div className="board-columns" id="task-columns">
              {taskColumns.map((column) => (
                <TaskColumn
                  key={column.id}
                  column={column}
                  tasks={filteredTasks.filter((task) => task.status === column.id)}
                  onStatusChange={changeTaskStatus}
                  onDelete={deleteTask}
                  onEdit={openEditForm}
                  onAddTask={openCreateForm}
                />
              ))}
            </div>
            <footer className="board-footer">
              <span className="footer-status-dot" /> Changes are session-only{' '}
              <span className="footer-separator">·</span> {tasks.length} tasks in this board
            </footer>
          </>
        )}
      </div>
      {isFormOpen && (
        <TaskForm
          key={editingTask?.id ?? 'new-task'}
          boardName={board.name}
          users={users}
          initialTask={editingTask ?? undefined}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          submitError={mutationError?.message ?? null}
          onClose={() => setIsFormOpen(false)}
          onSave={saveTask}
        />
      )}
    </>
  )
}

function toTaskDraft(task: Task, status: TaskStatus = task.status): TaskDraft {
  return {
    title: task.title,
    description: task.description,
    priority: task.priority,
    status,
    userId: task.userId,
  }
}

function BoardPage() {
  const { boardId } = useParams<{ boardId: string }>()
  const board = boards.find((item) => item.id === boardId)

  if (!board) return <NotFoundPage />

  return <BoardWorkspace key={board.id} board={board} />
}

export default BoardPage
