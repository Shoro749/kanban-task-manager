import { Profiler, type ProfilerOnRenderCallback } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTodo, deleteTodo, fetchTodos, updateTodo } from '../api/tasks'
import { fetchUsers } from '../api/users'
import { BoardFiltersProvider } from '../context/BoardFiltersProvider'
import { useBoardViewStore } from '../stores/boardViewStore'
import type { Task, TaskDraft } from '../types/task'
import type { UserSummary } from '../types/user'
import AppLayout from '../app/AppLayout'
import BoardPage from '../pages/BoardPage'

vi.mock('../api/tasks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/tasks')>()
  return {
    ...actual,
    fetchTodos: vi.fn(),
    createTodo: vi.fn(),
    updateTodo: vi.fn(),
    deleteTodo: vi.fn(),
  }
})

vi.mock('../api/users', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/users')>()
  return { ...actual, fetchUsers: vi.fn() }
})

type ApiTask = Omit<Task, 'assignee'>

const users: UserSummary[] = [
  { id: 1, firstName: 'Alex', lastName: 'Morgan' },
  { id: 2, firstName: 'Jamie', lastName: 'Lee' },
]

function makeTask(
  id: string,
  title: string,
  priority: ApiTask['priority'],
  status: ApiTask['status'] = 'todo',
): ApiTask {
  return { id, title, description: `${title} description`, priority, status, userId: 1 }
}

let apiTasks: ApiTask[]

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  })
}

function renderBoard(options: { onProfilerRender?: ProfilerOnRenderCallback } = {}) {
  const user = userEvent.setup()
  const queryClient = createTestQueryClient()
  const board = (
    <QueryClientProvider client={queryClient}>
      <BoardFiltersProvider>
        <MemoryRouter initialEntries={['/boards/product-launch']}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/boards/:boardId" element={<BoardPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </BoardFiltersProvider>
    </QueryClientProvider>
  )
  const view = render(
    options.onProfilerRender ? (
      <Profiler id="board-flow" onRender={options.onProfilerRender}>
        {board}
      </Profiler>
    ) : (
      board
    ),
  )

  return { ...view, user, queryClient }
}

beforeEach(() => {
  apiTasks = [
    makeTask('1', 'Prepare release notes', 'High'),
    makeTask('2', 'Review support tickets', 'Medium', 'in-progress'),
    makeTask('3', 'Watch a documentary', 'Low', 'done'),
  ]
  useBoardViewStore.setState({ viewMode: 'board' })
  vi.mocked(fetchTodos).mockImplementation(async () => [...apiTasks])
  vi.mocked(fetchUsers).mockResolvedValue(users)
  vi.mocked(createTodo).mockImplementation(async (draft: TaskDraft) => {
    apiTasks = [...apiTasks, { ...draft, id: 'created-task' }]
  })
  vi.mocked(updateTodo).mockImplementation(async (id, draft) => {
    apiTasks = apiTasks.map((task) => (task.id === id ? { ...draft, id } : task))
  })
  vi.mocked(deleteTodo).mockImplementation(async (id) => {
    apiTasks = apiTasks.filter((task) => task.id !== id)
  })
})

afterEach(() => {
  vi.clearAllMocks()
})

describe('Kanban board user flows', () => {
  it('creates a task and refetches the invalidated Todos query', async () => {
    const { user } = renderBoard()
    await screen.findByRole('heading', { name: 'Prepare release notes' })
    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.type(screen.getByLabelText('Task name'), 'Ship accessibility fixes')
    await user.type(screen.getByLabelText(/Description/), 'Check keyboard flow before release')
    await user.selectOptions(screen.getByLabelText('Priority'), 'High')
    await user.selectOptions(screen.getByLabelText('Status'), 'in-progress')
    await user.selectOptions(screen.getByLabelText('Assignee'), '2')
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    expect(await screen.findByRole('heading', { name: 'Ship accessibility fixes' })).toBeVisible()
    expect(vi.mocked(createTodo).mock.calls[0]?.[0]).toEqual({
      title: 'Ship accessibility fixes',
      description: 'Check keyboard flow before release',
      priority: 'High',
      status: 'in-progress',
      userId: 2,
    })
    await waitFor(() => expect(fetchTodos).toHaveBeenCalledTimes(2))
  })

  it('validates required and overlong fields with accessible error references', async () => {
    const { user } = renderBoard()
    await screen.findByRole('heading', { name: 'Prepare release notes' })
    await user.click(screen.getByRole('button', { name: 'New task' }))
    const title = screen.getByLabelText('Task name')
    await user.type(title, '   ')
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    expect(await screen.findByText('Enter a task name.')).toBeVisible()
    expect(title).toHaveAttribute('aria-invalid', 'true')
    expect(title).toHaveAttribute('aria-describedby', 'task-title-error')
    expect(createTodo).not.toHaveBeenCalled()

    fireEvent.change(title, { target: { value: 'A'.repeat(101) } })
    const description = screen.getByLabelText(/Description/)
    fireEvent.change(description, { target: { value: 'D'.repeat(301) } })
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    expect(await screen.findByText('Task name must be 100 characters or fewer.')).toBeVisible()
    expect(screen.getByText('Description must be 300 characters or fewer.')).toBeVisible()
    expect(title).toHaveAttribute('aria-describedby', 'task-title-error')
    expect(description).toHaveAttribute('aria-describedby', 'task-description-error')
    expect(createTodo).not.toHaveBeenCalled()
  })

  it('edits, changes status, then deletes a task and invalidates after each mutation', async () => {
    const { user } = renderBoard()
    await screen.findByRole('heading', { name: 'Prepare release notes' })
    const originalCard = screen
      .getByRole('heading', { name: 'Prepare release notes' })
      .closest('article')
    if (!originalCard) throw new Error('Expected the task heading to be inside a task card.')
    const card = within(originalCard)
    await user.click(card.getByRole('button', { name: 'Edit Prepare release notes' }))
    await user.clear(screen.getByLabelText('Task name'))
    await user.type(screen.getByLabelText('Task name'), 'Finalize release notes')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('heading', { name: 'Finalize release notes' })).toBeVisible()
    expect(vi.mocked(updateTodo).mock.calls[0]?.[0]).toBe('1')
    expect(vi.mocked(updateTodo).mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({ title: 'Finalize release notes' }),
    )

    const editedCardElement = screen
      .getByRole('heading', { name: 'Finalize release notes' })
      .closest('article')
    if (!editedCardElement) throw new Error('Expected the edited task inside a task card.')
    await user.selectOptions(
      within(editedCardElement).getByLabelText('Status for Finalize release notes'),
      'done',
    )
    await waitFor(() => {
      expect(vi.mocked(updateTodo).mock.calls.at(-1)?.[0]).toBe('1')
      expect(vi.mocked(updateTodo).mock.calls.at(-1)?.[1]).toEqual(
        expect.objectContaining({ status: 'done' }),
      )
    })

    const completedCard = screen
      .getByRole('heading', { name: 'Finalize release notes' })
      .closest('article')
    if (!completedCard) throw new Error('Expected the completed task inside a task card.')
    await user.click(
      within(completedCard).getByRole('button', {
        name: 'Delete Finalize release notes',
      }),
    )
    await waitFor(() => expect(vi.mocked(deleteTodo).mock.calls[0]?.[0]).toBe('1'))
    await waitFor(() => expect(fetchTodos).toHaveBeenCalledTimes(4))
    expect(
      screen.queryByRole('heading', { name: 'Finalize release notes' }),
    ).not.toBeInTheDocument()
  })

  it('searches and filters by priority, retaining the filters when switching views', async () => {
    const { user } = renderBoard()
    await screen.findByRole('heading', { name: 'Prepare release notes' })
    const search = screen.getByRole('searchbox', { name: 'Search tasks by title' })
    await user.type(search, 'review')
    expect(screen.getByRole('heading', { name: 'Review support tickets' })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Prepare release notes' })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByRole('combobox', { name: 'Filter by priority' }), 'Low')
    expect(screen.getByRole('status')).toHaveTextContent(
      'No tasks match the current search and priority filter.',
    )
    await user.click(screen.getByRole('button', { name: /^List$/ }))
    expect(screen.getByRole('region', { name: 'Tasks list' })).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent(
      'No tasks match the current search and priority filter.',
    )

    await user.click(screen.getByRole('button', { name: /^Clear$/ }))
    expect(screen.getAllByRole('article')).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: /^Board$/ }))
    expect(screen.getAllByRole('region')).toHaveLength(3)
  })

  it('shows loading, API error and empty states', async () => {
    vi.mocked(fetchTodos).mockImplementation(() => new Promise(() => {}))
    renderBoard()
    expect(screen.getByRole('status')).toHaveTextContent('Loading tasks and users...')
  })

  it('shows an API error state', async () => {
    vi.mocked(fetchTodos).mockRejectedValue(new Error('Mock service unavailable'))
    renderBoard()
    expect(await screen.findByRole('alert')).toHaveTextContent('Mock service unavailable')
  })

  it('shows an empty state when the API returns no tasks', async () => {
    vi.mocked(fetchTodos).mockResolvedValue([])
    renderBoard()
    expect(await screen.findByText('No tasks yet. Create one to get started.')).toBeVisible()
  })

  it('switches between board and list layouts', async () => {
    const { user } = renderBoard()
    await screen.findByRole('heading', { name: 'Prepare release notes' })
    expect(screen.getAllByRole('region')).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: /^List$/ }))
    expect(screen.getByRole('region', { name: 'Tasks list' })).toBeVisible()
    expect(screen.getAllByRole('article')).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: /^Board$/ }))
    expect(screen.getAllByRole('region')).toHaveLength(3)
  })

  it('supports keyboard focus in the task dialog and restores focus on close', async () => {
    const { user } = renderBoard()
    await screen.findByRole('heading', { name: 'Prepare release notes' })
    const trigger = screen.getByRole('button', { name: 'New task' })
    document.body.focus()
    for (let tabCount = 0; tabCount < 30 && document.activeElement !== trigger; tabCount += 1) {
      await user.tab()
    }
    expect(trigger).toHaveFocus()
    await user.keyboard('{Enter}')
    const title = screen.getByLabelText('Task name')
    expect(title).toHaveFocus()
    expect(title.matches(':focus-visible')).toBe(true)
    expect(screen.getByRole('dialog', { name: 'Create a task' })).toHaveAttribute(
      'aria-modal',
      'true',
    )

    await user.keyboard('{Tab}')
    expect(screen.getByLabelText(/Description/)).toHaveFocus()
    await user.keyboard('{Shift>}{Tab}{/Shift}')
    expect(title).toHaveFocus()
    await user.keyboard('{Shift>}{Tab}{/Shift}')
    expect(screen.getByRole('button', { name: 'Close form' })).toHaveFocus()
    await user.keyboard('{Shift>}{Tab}{/Shift}')
    expect(screen.getByRole('button', { name: 'Create task' })).toHaveFocus()
    await user.keyboard('{Tab}')
    expect(screen.getByRole('button', { name: 'Close form' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(trigger).toHaveFocus()

    await user.keyboard('{Enter}')
    await user.keyboard('Keyboard-created task')
    for (let tabCount = 0; tabCount < 6; tabCount += 1) {
      await user.tab()
    }
    expect(screen.getByRole('button', { name: 'Create task' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('heading', { name: 'Keyboard-created task' })).toBeVisible()
    expect(trigger).toHaveFocus()
  })

  it('has no axe violations on the loaded board interface', async () => {
    const user = userEvent.setup()
    const { container } = renderBoard()
    await screen.findByRole('heading', { name: 'Prepare release notes' })
    const boardResults = await axe(container)
    expect(boardResults.violations).toEqual([])

    await user.click(screen.getByRole('button', { name: 'New task' }))
    const dialogResults = await axe(container)
    expect(dialogResults.violations).toEqual([])
  })

  it('profiles the same 30-task search scenario used for before/after comparison', async () => {
    apiTasks = [
      ...apiTasks,
      ...Array.from({ length: 27 }, (_, index) =>
        makeTask(`perf-${index}`, `Profiler task ${index}`, 'Medium'),
      ),
    ]
    const profile: Array<{ phase: string; actualDuration: number }> = []
    const onRender: ProfilerOnRenderCallback = (_id, phase, actualDuration) => {
      profile.push({ phase, actualDuration })
    }
    const { user } = renderBoard({ onProfilerRender: onRender })

    await screen.findByRole('heading', { name: 'Prepare release notes' })
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(30))
    profile.length = 0
    await user.type(screen.getByRole('searchbox', { name: 'Search tasks by title' }), 'Profiler')
    await screen.findByRole('heading', { name: 'Profiler task 0' })

    const measuredCommits = profile.filter((entry) => entry.phase === 'update')
    expect(measuredCommits.length).toBeGreaterThan(0)
    console.info(
      'PROFILER_SEARCH_30_TASKS',
      JSON.stringify({
        updates: measuredCommits.length,
        totalActualDurationMs: measuredCommits.reduce(
          (total, entry) => total + entry.actualDuration,
          0,
        ),
        meanActualDurationMs:
          measuredCommits.reduce((total, entry) => total + entry.actualDuration, 0) /
          measuredCommits.length,
      }),
    )
  })
})
