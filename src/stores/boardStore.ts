import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { initialBoards } from '../data/boards'
import type { Board } from '../types/board'
import type { Task, TaskDraft } from '../types/task'

type LocalTask = Omit<Task, 'assignee'>

type BoardStore = {
  boards: Board[]
  tasksByBoard: Record<string, LocalTask[]>

  createBoard: (name: string) => string | null
  renameBoard: (boardId: string, name: string) => void
  deleteBoard: (boardId: string) => void

  createTask: (boardId: string, draft: TaskDraft) => void
  updateTask: (boardId: string, taskId: string, draft: TaskDraft) => void
  deleteTask: (boardId: string, taskId: string) => void
}

const initialTasks: Record<string, LocalTask[]> = {
  'website-refresh': [
    {
      id: 'website-1',
      title: 'Review current website structure',
      description: 'Identify pages that need improvements.',
      priority: 'High',
      status: 'todo',
      userId: 1,
    },
    {
      id: 'website-2',
      title: 'Create new homepage design',
      description: 'Prepare the first version of the homepage.',
      priority: 'Medium',
      status: 'in-progress',
      userId: 2,
    },
    {
      id: 'website-3',
      title: 'Collect design references',
      description: 'Find examples of websites with a similar style.',
      priority: 'Low',
      status: 'done',
      userId: 1,
    },
  ],
  'content-calendar': [
    {
      id: 'content-1',
      title: 'Plan January content',
      description: 'Prepare a list of upcoming publications.',
      priority: 'High',
      status: 'todo',
      userId: 2,
    },
    {
      id: 'content-2',
      title: 'Write article draft',
      description: 'Prepare the first draft for the blog.',
      priority: 'Medium',
      status: 'in-progress',
      userId: 1,
    },
    {
      id: 'content-3',
      title: 'Review social media posts',
      description: 'Check the content prepared for publication.',
      priority: 'Low',
      status: 'done',
      userId: 2,
    },
  ],
}

const tones: Board['tone'][] = ['mint', 'coral', 'violet']

export const useBoardStore = create<BoardStore>()(
  persist(
    (set) => ({
      boards: initialBoards,
      tasksByBoard: initialTasks,

      createBoard: (name) => {
        const normalizedName = name.trim()

        if (!normalizedName) return null

        const id = crypto.randomUUID()

        set((state) => ({
          boards: [
            ...state.boards,
            {
              id,
              name: normalizedName,
              description: 'A new space for your tasks.',
              teamLabel: 'MY BOARD',
              tone: tones[state.boards.length % tones.length],
              source: 'local',
            },
          ],
          tasksByBoard: {
            ...state.tasksByBoard,
            [id]: [],
          },
        }))

        return id
      },

      renameBoard: (boardId, name) => {
        const normalizedName = name.trim()

        if (!normalizedName) return

        set((state) => ({
          boards: state.boards.map((board) =>
            board.id === boardId ? { ...board, name: normalizedName } : board,
          ),
        }))
      },

      deleteBoard: (boardId) => {
        set((state) => {
          if (state.boards.length <= 1) return state

          const remainingBoards = state.boards.filter((board) => board.id !== boardId)
          const deletedBoard = state.boards.find((board) => board.id === boardId)

          // Keep exactly one API-backed board.
          if (deletedBoard?.source === 'api') {
            remainingBoards[0] = {
              ...remainingBoards[0],
              source: 'api',
            }
          }

          const { [boardId]: deletedTasks, ...remainingTasks } = state.tasksByBoard
          void deletedTasks

          return {
            boards: remainingBoards,
            tasksByBoard: remainingTasks,
          }
        })
      },

      createTask: (boardId, draft) => {
        const task: LocalTask = {
          ...draft,
          id: crypto.randomUUID(),
        }

        set((state) => ({
          tasksByBoard: {
            ...state.tasksByBoard,
            [boardId]: [...(state.tasksByBoard[boardId] ?? []), task],
          },
        }))
      },

      updateTask: (boardId, taskId, draft) => {
        set((state) => ({
          tasksByBoard: {
            ...state.tasksByBoard,
            [boardId]: (state.tasksByBoard[boardId] ?? []).map((task) =>
              task.id === taskId ? { ...draft, id: taskId } : task,
            ),
          },
        }))
      },

      deleteTask: (boardId, taskId) => {
        set((state) => ({
          tasksByBoard: {
            ...state.tasksByBoard,
            [boardId]: (state.tasksByBoard[boardId] ?? []).filter((task) => task.id !== taskId),
          },
        }))
      },
    }),
    {
      name: 'orbit-board-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        boards: state.boards,
        tasksByBoard: state.tasksByBoard,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<BoardStore>
        const boards = persisted.boards?.length ? persisted.boards : currentState.boards
        const apiBoardIndex = Math.max(
          0,
          boards.findIndex((board) => board.source === 'api'),
        )

        return {
          ...currentState,
          ...persisted,
          boards: boards.map((board, index) => ({
            ...board,
            source: index === apiBoardIndex ? 'api' : 'local',
          })),
          tasksByBoard: persisted.tasksByBoard ?? currentState.tasksByBoard,
        }
      },
    },
  ),
)
