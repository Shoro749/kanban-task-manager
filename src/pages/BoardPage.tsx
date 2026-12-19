import { useCallback, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router'
import BoardView from '../components/BoardView'
import { createTodo, deleteTodo, fetchTodos, todosQueryKey, updateTodo } from '../api/tasks'
import { fetchUsers, usersQueryKey } from '../api/users'
import { useBoardFilters } from '../hooks/useBoardFilters'
import { useBoardStore } from '../stores/boardStore'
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
  const [returnFocusTarget, setReturnFocusTarget] = useState<HTMLElement | null>(null)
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
  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data])
  const usersById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users])
  const tasks = useMemo(
    () =>
      (tasksQuery.data ?? []).map((task) => ({
        ...task,
        assignee: usersById.get(task.userId) ?? null,
      })),
    [tasksQuery.data, usersById],
  )
  const filteredTasks = useMemo(() => {
    const normalizedSearch = filters.search.trim().toLocaleLowerCase()
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLocaleLowerCase().includes(normalizedSearch)
      const matchesPriority = filters.priority === 'all' || task.priority === filters.priority
      return matchesSearch && matchesPriority
    })
  }, [filters.priority, filters.search, tasks])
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

  const resetMutationErrors = useCallback(() => {
    resetCreateMutation()
    resetUpdateMutation()
    resetDeleteMutation()
  }, [resetCreateMutation, resetDeleteMutation, resetUpdateMutation])

  const openCreateForm = useCallback(
    (trigger: HTMLElement) => {
      resetMutationErrors()
      setReturnFocusTarget(trigger)
      setEditingTask(null)
      setIsFormOpen(true)
    },
    [resetMutationErrors],
  )

  const openEditForm = useCallback(
    (task: Task, trigger: HTMLElement) => {
      resetMutationErrors()
      setReturnFocusTarget(trigger)
      setEditingTask(task)
      setIsFormOpen(true)
    },
    [resetMutationErrors],
  )

  const changeTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const task = tasks.find((item) => item.id === taskId)
      if (task) mutateUpdate({ id: task.id, draft: toTaskDraft(task, status) })
    },
    [mutateUpdate, tasks],
  )

  const deleteTask = useCallback(
    (taskId: string) => {
      mutateDelete(taskId)
    },
    [mutateDelete],
  )

  const saveTask = useCallback(
    async (draft: TaskDraft) => {
      if (editingTask) await mutateUpdateAsync({ id: editingTask.id, draft })
      else await mutateCreateAsync(draft)
      setIsFormOpen(false)
      setEditingTask(null)
    },
    [editingTask, mutateCreateAsync, mutateUpdateAsync],
  )

  return (
    <BoardView
      board={board}
      tasks={filteredTasks}
      totalTaskCount={tasks.length}
      emptyMessage={
        tasks.length === 0
          ? 'No tasks yet. Create one to get started.'
          : 'No tasks match the current search and priority filter.'
      }
      users={users}
      isLoading={isLoading}
      loadError={queryError?.message ?? null}
      mutationError={mutationError?.message ?? null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      isFormOpen={isFormOpen}
      editingTask={editingTask}
      returnFocusTarget={returnFocusTarget}
      onRetry={() => {
        void tasksQuery.refetch()
        void usersQuery.refetch()
      }}
      onCreateTask={openCreateForm}
      onEditTask={openEditForm}
      onDeleteTask={deleteTask}
      onStatusChange={changeTaskStatus}
      onCloseForm={() => setIsFormOpen(false)}
      onSaveTask={saveTask}
    />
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
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [returnFocusTarget, setReturnFocusTarget] = useState<HTMLElement | null>(null)
  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data])
  const usersById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users])
  const tasks = useMemo(
    () => localTasks.map((task) => ({ ...task, assignee: usersById.get(task.userId) ?? null })),
    [localTasks, usersById],
  )
  const filteredTasks = useMemo(() => {
    const normalizedSearch = filters.search.trim().toLocaleLowerCase()
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLocaleLowerCase().includes(normalizedSearch)
      const matchesPriority = filters.priority === 'all' || task.priority === filters.priority
      return matchesSearch && matchesPriority
    })
  }, [filters.priority, filters.search, tasks])

  const openCreateForm = useCallback((trigger: HTMLElement) => {
    setReturnFocusTarget(trigger)
    setEditingTask(null)
    setIsFormOpen(true)
  }, [])

  const openEditForm = useCallback((task: Task, trigger: HTMLElement) => {
    setReturnFocusTarget(trigger)
    setEditingTask(task)
    setIsFormOpen(true)
  }, [])

  const changeTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const task = tasks.find((item) => item.id === taskId)
      if (task) updateLocalTask(board.id, taskId, toTaskDraft(task, status))
    },
    [board.id, tasks, updateLocalTask],
  )

  const saveTask = useCallback(
    async (draft: TaskDraft) => {
      if (editingTask) updateLocalTask(board.id, editingTask.id, draft)
      else createLocalTask(board.id, draft)
      setIsFormOpen(false)
      setEditingTask(null)
    },
    [board.id, createLocalTask, editingTask, updateLocalTask],
  )

  return (
    <BoardView
      board={board}
      tasks={filteredTasks}
      totalTaskCount={tasks.length}
      emptyMessage={
        tasks.length === 0
          ? 'No tasks yet. Create one to get started.'
          : 'No tasks match the current search and priority filter.'
      }
      users={users}
      isLoading={usersQuery.isPending}
      loadError={usersQuery.error?.message ?? null}
      mutationError={null}
      isSubmitting={false}
      isFormOpen={isFormOpen}
      editingTask={editingTask}
      returnFocusTarget={returnFocusTarget}
      onRetry={() => void usersQuery.refetch()}
      onCreateTask={openCreateForm}
      onEditTask={openEditForm}
      onDeleteTask={(taskId) => deleteLocalTask(board.id, taskId)}
      onStatusChange={changeTaskStatus}
      onCloseForm={() => setIsFormOpen(false)}
      onSaveTask={saveTask}
    />
  )
}

export default BoardPage
