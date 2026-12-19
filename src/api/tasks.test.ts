import { afterEach, describe, expect, it, vi } from 'vitest'
import { createTodo, deleteTodo, fetchTodo, fetchTodos, updateTodo } from './tasks'
import { fetchUsers } from './users'
import type { TaskDraft } from '../types/task'

const draft: TaskDraft = {
  title: 'Test task',
  description: 'API test',
  priority: 'High',
  status: 'done',
  userId: 7,
}

const todoResponse = {
  id: 1,
  todo: 'Existing task',
  completed: false,
  userId: 1,
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('DummyJSON API modules', () => {
  it('passes query AbortSignals through Todos and Users fetchers', async () => {
    const controller = new AbortController()
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ todos: [todoResponse], total: 1, skip: 0, limit: 30 })),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ users: [{ id: 1, firstName: 'Alex', lastName: 'Morgan' }] })),
      )
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchTodos(controller.signal)).resolves.toEqual([
      {
        id: '1',
        title: 'Existing task',
        description: '',
        priority: 'Medium',
        status: 'todo',
        userId: 1,
      },
    ])
    await expect(fetchUsers(controller.signal)).resolves.toEqual([
      { id: 1, firstName: 'Alex', lastName: 'Morgan' },
    ])

    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(controller.signal)
    expect(fetchMock.mock.calls[1]?.[1]?.signal).toBe(controller.signal)
  })

  it('fetches one task by ID and passes its query AbortSignal', async () => {
    const controller = new AbortController()
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(todoResponse)))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchTodo('1', controller.signal)).resolves.toEqual({
      id: '1',
      title: 'Existing task',
      description: '',
      priority: 'Medium',
      status: 'todo',
      userId: 1,
    })
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://dummyjson.com/todos/1')
    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(controller.signal)
  })

  it('uses the DummyJSON create, update and delete endpoints with typed payloads', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 255, todo: draft.title, completed: true, userId: 7 })),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...todoResponse, todo: draft.title })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: 1, isDeleted: true })))
    vi.stubGlobal('fetch', fetchMock)

    await createTodo(draft)
    await updateTodo('1', draft)
    await deleteTodo('1')

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://dummyjson.com/todos/add')
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('POST')
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      todo: 'Test task',
      completed: true,
      userId: 7,
    })
    expect(fetchMock.mock.calls[1]?.[0]).toBe('https://dummyjson.com/todos/1')
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe('PATCH')
    expect(fetchMock.mock.calls[2]?.[0]).toBe('https://dummyjson.com/todos/1')
    expect(fetchMock.mock.calls[2]?.[1]?.method).toBe('DELETE')
  })
})
