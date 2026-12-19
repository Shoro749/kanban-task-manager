import AppLayout from './AppLayout'
import BoardPage from '../pages/BoardPage'
import NotFoundPage from '../pages/NotFoundPage'
import OverviewPage from '../pages/OverviewPage'
import TaskDetailsPage from '../pages/TaskDetailsPage'

export const routes = [
  {
    path: '/',
    Component: AppLayout,
    children: [
      {
        index: true,
        Component: OverviewPage,
      },
      {
        path: 'boards/:boardId',
        Component: BoardPage,
      },
      {
        path: 'tasks/:id',
        Component: TaskDetailsPage,
      },
      {
        path: '*',
        Component: NotFoundPage,
      },
    ],
  },
]
