import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { initialBoards } from '../data/boards'
import { useBoardStore } from './boardStore'
import type { Task, TaskDraft } from '../types/task'

const emptyTasksByBoard: Record<string, Array<Omit<Task, 'assignee'>>> = {
  'website-refresh': [],
  'content-calendar': [],
}

const draft: TaskDraft = {
  title: 'Write project brief',
  description: 'Capture the scope and milestones.',
  priority: 'High',
  status: 'todo',
  userId: 1,
}

function resetStore() {
  localStorage.clear()
  useBoardStore.persist.clearStorage()
  useBoardStore.setState({ boards: initialBoards, tasksByBoard: { ...emptyTasksByBoard } })
}

beforeEach(resetStore)
afterEach(resetStore)

describe('persisted board store', () => {
  it('creates and renames a board with an independent empty task list', () => {
    const boardId = useBoardStore.getState().createBoard('  Research  ')

    expect(boardId).toBeTruthy()
    expect(useBoardStore.getState().boards.at(-1)).toMatchObject({
      id: boardId,
      name: 'Research',
      source: 'local',
    })
    expect(useBoardStore.getState().tasksByBoard[boardId!]).toEqual([])

    useBoardStore.getState().renameBoard(boardId!, 'Discovery')
    expect(useBoardStore.getState().boards.at(-1)?.name).toBe('Discovery')
  })

  it('isolates local task creation, editing, and deletion by board', () => {
    const { createTask, updateTask, deleteTask } = useBoardStore.getState()
    createTask('website-refresh', draft)
    const task = useBoardStore.getState().tasksByBoard['website-refresh'][0]
    updateTask('website-refresh', task.id, { ...draft, title: 'Updated brief', status: 'done' })

    expect(useBoardStore.getState().tasksByBoard['website-refresh']).toMatchObject([
      { id: task.id, title: 'Updated brief', status: 'done' },
    ])
    expect(useBoardStore.getState().tasksByBoard['content-calendar']).toEqual([])

    deleteTask('website-refresh', task.id)
    expect(useBoardStore.getState().tasksByBoard['website-refresh']).toEqual([])
  })

  it('does not delete the final board', () => {
    useBoardStore.setState({ boards: [initialBoards[0]], tasksByBoard: {} })

    useBoardStore.getState().deleteBoard(initialBoards[0].id)

    expect(useBoardStore.getState().boards).toHaveLength(1)
    expect(useBoardStore.getState().boards[0].id).toBe(initialBoards[0].id)
  })

  it('keeps exactly one API board when the original API board is deleted', () => {
    useBoardStore.getState().deleteBoard('product-launch')

    const boards = useBoardStore.getState().boards
    expect(boards.filter((board) => board.source === 'api')).toHaveLength(1)
    expect(boards[0]).toMatchObject({ id: 'website-refresh', source: 'api' })
  })

  it('restores board names and local tasks after store rehydration', async () => {
    const boardId = useBoardStore.getState().createBoard('Persist me')
    useBoardStore.getState().createTask(boardId!, draft)
    useBoardStore.getState().renameBoard(boardId!, 'Still here')
    const persistedValue = localStorage.getItem('orbit-board-storage')

    useBoardStore.setState({ boards: initialBoards, tasksByBoard: {} })
    if (persistedValue) localStorage.setItem('orbit-board-storage', persistedValue)
    await useBoardStore.persist.rehydrate()

    expect(useBoardStore.getState().boards.find((board) => board.id === boardId)?.name).toBe(
      'Still here',
    )
    expect(useBoardStore.getState().tasksByBoard[boardId!]).toHaveLength(1)
    expect(useBoardStore.getState().boards.filter((board) => board.source === 'api')).toHaveLength(
      1,
    )
  })
})
