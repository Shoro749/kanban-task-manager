import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { routes } from './AppRouter.tsx'
import queryClient from './queryClient'
import { BoardFiltersProvider } from '../context/BoardFiltersProvider'

const router = createBrowserRouter(routes)

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BoardFiltersProvider>
        <RouterProvider router={router} />
      </BoardFiltersProvider>
    </QueryClientProvider>
  )
}

export default App
