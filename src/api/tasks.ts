import { ApiError, isRecord, requestJson } from './http'
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '../types/task'

type DummyTodo = {
  id: number
  todo: string
  completed: boolean
  userId: number
}

type TodosResponse = {
  todos: DummyTodo[]
}

type TodoData = Omit<Task, 'assignee'>

const apiBase = 'https://dummyjson.com/todos'
const sessionChanges = new Map<string, TodoData | null>()
const serverIdsByClientId = new Map<string, number>()
const createdTaskIds = new Set<string>()
let nextClientId = 0

export const todosQueryKey = ['todos'] as const
export const todoQueryKey = (id: string) => [...todosQueryKey, id] as const

function isDummyTodo(value: unknown): value is DummyTodo {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.todo === 'string' &&
    typeof value.completed === 'boolean' &&
    typeof value.userId === 'number'
  )
}

function isTodosResponse(value: unknown): value is TodosResponse {
  return isRecord(value) && Array.isArray(value.todos) && value.todos.every(isDummyTodo)
}

function toTodoData(todo: DummyTodo): TodoData {
  return {
    id: String(todo.id),
    title: todo.todo,
    description: '',
    priority: 'Medium',
    status: todo.completed ? 'done' : 'todo',
    userId: todo.userId,
  }
}

function toApiTodoId(id: string): number {
  const mappedId = serverIdsByClientId.get(id)
  if (mappedId !== undefined) return mappedId

  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId < 1) {
    throw new Error('This task cannot be found by the API. Refresh and try again.')
  }

  return numericId
}

function jsonRequest(method: 'POST' | 'PATCH' | 'DELETE', body?: object): RequestInit {
  return {
    method,
    ...(body
      ? {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      : {}),
  }
}

export async function fetchTodos(signal?: AbortSignal): Promise<TodoData[]> {
  const response = await requestJson(`${apiBase}?limit=30`, undefined, signal)

  if (!isTodosResponse(response)) {
    throw new Error('The Todos API returned an invalid response.')
  }

  const todosById = new Map(
    response.todos.map((todo) => {
      const mappedTodo = toTodoData(todo)
      return [mappedTodo.id, mappedTodo]
    }),
  )

  for (const [id, override] of sessionChanges) {
    if (override) todosById.set(id, override)
    else todosById.delete(id)
  }

  return [...todosById.values()]
}

export async function fetchTodo(id: string, signal?: AbortSignal): Promise<TodoData> {
  const response = await requestJson(`${apiBase}/${encodeURIComponent(id)}`, undefined, signal)

  if (!isDummyTodo(response)) {
    throw new Error('The Todos API returned an invalid task.')
  }

  return toTodoData(response)
}

export async function createTodo(draft: TaskDraft): Promise<void> {
  const response = await requestJson(
    `${apiBase}/add`,
    jsonRequest('POST', {
      todo: draft.title,
      completed: draft.status === 'done',
      userId: draft.userId,
    }),
  )

  if (!isDummyTodo(response)) {
    throw new Error('The Todos API returned an invalid created task.')
  }

  const id = `client-${++nextClientId}`
  const todo: TodoData = { ...draft, id }
  sessionChanges.set(id, todo)
  serverIdsByClientId.set(id, response.id)
  createdTaskIds.add(id)
}

export async function updateTodo(id: string, draft: TaskDraft): Promise<void> {
  try {
    const response = await requestJson(
      `${apiBase}/${toApiTodoId(id)}`,
      jsonRequest('PATCH', {
        todo: draft.title,
        completed: draft.status === 'done',
        userId: draft.userId,
      }),
    )

    if (!isDummyTodo(response)) {
      throw new Error('The Todos API returned an invalid updated task.')
    }
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404 && createdTaskIds.has(id))) {
      throw error
    }
  }

  sessionChanges.set(id, { ...draft, id })
}

export async function deleteTodo(id: string): Promise<void> {
  try {
    const response = await requestJson(`${apiBase}/${toApiTodoId(id)}`, jsonRequest('DELETE'))

    if (!isRecord(response) || response.isDeleted !== true) {
      throw new Error('The Todos API could not delete this task.')
    }
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404 && createdTaskIds.has(id))) {
      throw error
    }
  }

  sessionChanges.set(id, null)
}

export function isTaskStatus(value: string): value is TaskStatus {
  return value === 'todo' || value === 'in-progress' || value === 'done'
}

export function isTaskPriority(value: string): value is TaskPriority {
  return value === 'Low' || value === 'Medium' || value === 'High'
}
