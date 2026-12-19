import { useCallback, useMemo, useState } from 'react'
import type { BoardFiltersState } from '../context/boardFiltersContext'
import type { Task, TaskDraft, TaskStatus } from '../types/task'
import type { UserSummary } from '../types/user'

type UseBoardWorkspaceOptions = {
  sourceTasks: Array<Omit<Task, 'assignee'>>
  users: UserSummary[]
  filters: BoardFiltersState
  onStatusChange: (task: Task, draft: TaskDraft) => void
  onSaveTask: (editingTask: Task | null, draft: TaskDraft) => Promise<void>
  resetMutationErrors?: () => void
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

export function useBoardWorkspace({
  sourceTasks,
  users,
  filters,
  onStatusChange,
  onSaveTask,
  resetMutationErrors,
}: UseBoardWorkspaceOptions) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [returnFocusTarget, setReturnFocusTarget] = useState<HTMLElement | null>(null)
  const usersById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users])
  const tasks = useMemo(
    () => sourceTasks.map((task) => ({ ...task, assignee: usersById.get(task.userId) ?? null })),
    [sourceTasks, usersById],
  )
  const filteredTasks = useMemo(() => {
    const normalizedSearch = filters.search.trim().toLocaleLowerCase()
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLocaleLowerCase().includes(normalizedSearch)
      const matchesPriority = filters.priority === 'all' || task.priority === filters.priority
      return matchesSearch && matchesPriority
    })
  }, [filters.priority, filters.search, tasks])

  const openCreateForm = useCallback(
    (trigger: HTMLElement) => {
      resetMutationErrors?.()
      setReturnFocusTarget(trigger)
      setEditingTask(null)
      setIsFormOpen(true)
    },
    [resetMutationErrors],
  )

  const openEditForm = useCallback(
    (task: Task, trigger: HTMLElement) => {
      resetMutationErrors?.()
      setReturnFocusTarget(trigger)
      setEditingTask(task)
      setIsFormOpen(true)
    },
    [resetMutationErrors],
  )

  const changeTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const task = tasks.find((item) => item.id === taskId)
      if (task) onStatusChange(task, toTaskDraft(task, status))
    },
    [onStatusChange, tasks],
  )

  const saveTask = useCallback(
    async (draft: TaskDraft) => {
      await onSaveTask(editingTask, draft)
      setIsFormOpen(false)
      setEditingTask(null)
    },
    [editingTask, onSaveTask],
  )

  const closeForm = useCallback(() => setIsFormOpen(false), [])

  return {
    tasks: filteredTasks,
    totalTaskCount: tasks.length,
    users,
    isFormOpen,
    editingTask,
    returnFocusTarget,
    openCreateForm,
    openEditForm,
    changeTaskStatus,
    closeForm,
    saveTask,
  }
}
