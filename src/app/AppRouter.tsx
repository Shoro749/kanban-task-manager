import AppLayout from './AppLayout'
import BoardPage from '../pages/BoardPage'
import NotFoundPage from '../pages/NotFoundPage'
import OverviewPage from '../pages/OverviewPage'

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
        path: '*',
        Component: NotFoundPage,
      },
    ],
  },
]
