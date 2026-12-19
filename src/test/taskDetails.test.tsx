import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AppLayout from '../app/AppLayout'
import TaskDetailsPage from '../pages/TaskDetailsPage'

const todoResponse = {
  id: 12,
  todo: 'Review the launch checklist',
  completed: true,
  userId: 4,
}

function renderTaskDetails() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/tasks/12']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/tasks/:id" element={<TaskDetailsPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Task details page', () => {
  it('loads the task by route ID and displays its details', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify(todoResponse)))
    vi.stubGlobal('fetch', fetchMock)
    renderTaskDetails()

    expect(await screen.findByRole('heading', { name: todoResponse.todo })).toBeVisible()
    expect(screen.getByText('done')).toBeVisible()
    expect(screen.getByText('Medium')).toBeVisible()
    expect(screen.getByText('No description is available for this task.')).toBeVisible()
    expect(screen.getByText('Task details')).toBeVisible()
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://dummyjson.com/todos/12')
  })

  it('shows a loading state while the task request is pending', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(() => new Promise(() => {})),
    )
    renderTaskDetails()

    expect(screen.getByRole('status')).toHaveTextContent('Loading task details...')
  })

  it('shows a not-found state for a missing API task', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(
          new Response(JSON.stringify({ message: 'Todo not found' }), { status: 404 }),
        ),
    )
    renderTaskDetails()

    expect(await screen.findByText('This task does not exist.')).toBeVisible()
  })

  it('shows an error and retry action when the API is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('offline')))
    renderTaskDetails()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to reach the API. Check your internet connection and try again.',
    )
    expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible()
  })
})
