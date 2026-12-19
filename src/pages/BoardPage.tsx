import { useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router'
import BoardView from '../components/BoardView'
import { createTodo, deleteTodo, fetchTodos, todosQueryKey, updateTodo } from '../api/tasks'
import { fetchUsers, usersQueryKey } from '../api/users'
import { useBoardFilters } from '../hooks/useBoardFilters'
import { useBoardWorkspace } from '../hooks/useBoardWorkspace'
import { useBoardStore } from '../stores/boardStore'
import type { Board } from '../types/board'
import type { Task, TaskDraft } from '../types/task'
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
  const isLoading = tasksQuery.isPending || usersQuery.isPending
  const queryError = tasksQuery.error ?? usersQuery.error
  const mutationError = createMutation.error ?? updateMutation.error ?? deleteMutation.error
  const resetCreateMutation = createMutation.reset
  const resetUpdateMutation = updateMutation.reset
  const resetDeleteMutation = deleteMutation.reset
  const mutateUpdate = updateMutation.mutate
  const mutateDelete = deleteMutation.mutate
  const mutateCreateAsync = createMutation.mutateAsync
  const mutateUpdateAsync = updateMutation.mutateAsync
  const users = usersQuery.data ?? []

  const resetMutationErrors = useCallback(() => {
    resetCreateMutation()
    resetUpdateMutation()
    resetDeleteMutation()
  }, [resetCreateMutation, resetDeleteMutation, resetUpdateMutation])

  const changeTaskStatus = useCallback(
    (task: Task, draft: TaskDraft) => {
      mutateUpdate({ id: task.id, draft })
    },
    [mutateUpdate],
  )

  const deleteTask = useCallback(
    (taskId: string) => {
      mutateDelete(taskId)
    },
    [mutateDelete],
  )

  const saveTask = useCallback(
    async (task: Task | null, draft: TaskDraft) => {
      if (task) await mutateUpdateAsync({ id: task.id, draft })
      else await mutateCreateAsync(draft)
    },
    [mutateCreateAsync, mutateUpdateAsync],
  )
  const workspace = useBoardWorkspace({
    sourceTasks: tasksQuery.data ?? [],
    users,
    filters,
    onStatusChange: changeTaskStatus,
    onSaveTask: saveTask,
    resetMutationErrors,
  })

  return (
    <BoardView
      board={board}
      tasks={workspace.tasks}
      totalTaskCount={workspace.totalTaskCount}
      emptyMessage={
        workspace.totalTaskCount === 0
          ? 'No tasks yet. Create one to get started.'
          : 'No tasks match the current search and priority filter.'
      }
      users={users}
      isLoading={isLoading}
      loadError={queryError?.message ?? null}
      mutationError={mutationError?.message ?? null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      isFormOpen={workspace.isFormOpen}
      editingTask={workspace.editingTask}
      returnFocusTarget={workspace.returnFocusTarget}
      onRetry={() => {
        void tasksQuery.refetch()
        void usersQuery.refetch()
      }}
      onCreateTask={workspace.openCreateForm}
      onEditTask={workspace.openEditForm}
      onDeleteTask={deleteTask}
      onStatusChange={workspace.changeTaskStatus}
      onCloseForm={workspace.closeForm}
      onSaveTask={workspace.saveTask}
    />
  )
}

function BoardPage() {
  const { boardId } = useParams<{ boardId: string }>()
  const board = useBoardStore((state) => state.boards.find((item) => item.id === boardId))

  if (!board) return <NotFoundPage />

  return board.source === 'api' ? (
    <BoardWorkspace key={board.id} board={board} />
  ) : (
    <LocalBoardWorkspace key={board.id} board={board} />
  )
}

function LocalBoardWorkspace({ board }: { board: Board }) {
  const localTasks = useBoardStore((state) => state.tasksByBoard[board.id] ?? [])
  const createLocalTask = useBoardStore((state) => state.createTask)
  const updateLocalTask = useBoardStore((state) => state.updateTask)
  const deleteLocalTask = useBoardStore((state) => state.deleteTask)
  const usersQuery = useQuery({
    queryKey: usersQueryKey,
    queryFn: ({ signal }) => fetchUsers(signal),
  })
  const { filters } = useBoardFilters()
  const users = usersQuery.data ?? []

  const changeTaskStatus = useCallback(
    (task: Task, draft: TaskDraft) => {
      updateLocalTask(board.id, task.id, draft)
    },
    [board.id, updateLocalTask],
  )

  const saveTask = useCallback(
    async (task: Task | null, draft: TaskDraft) => {
      if (task) updateLocalTask(board.id, task.id, draft)
      else createLocalTask(board.id, draft)
    },
    [board.id, createLocalTask, updateLocalTask],
  )
  const workspace = useBoardWorkspace({
    sourceTasks: localTasks,
    users,
    filters,
    onStatusChange: changeTaskStatus,
    onSaveTask: saveTask,
  })

  return (
    <BoardView
      board={board}
      tasks={workspace.tasks}
      totalTaskCount={workspace.totalTaskCount}
      emptyMessage={
        workspace.totalTaskCount === 0
          ? 'No tasks yet. Create one to get started.'
          : 'No tasks match the current search and priority filter.'
      }
      users={users}
      isLoading={usersQuery.isPending}
      loadError={usersQuery.error?.message ?? null}
      mutationError={null}
      isSubmitting={false}
      isFormOpen={workspace.isFormOpen}
      editingTask={workspace.editingTask}
      returnFocusTarget={workspace.returnFocusTarget}
      onRetry={() => void usersQuery.refetch()}
      onCreateTask={workspace.openCreateForm}
      onEditTask={workspace.openEditForm}
      onDeleteTask={(taskId) => deleteLocalTask(board.id, taskId)}
      onStatusChange={workspace.changeTaskStatus}
      onCloseForm={workspace.closeForm}
      onSaveTask={workspace.saveTask}
    />
  )
}

export default BoardPage
