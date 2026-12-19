import type { Board } from '../types/board'

export const initialBoards: Board[] = [
  {
    id: 'api-tasks',
    name: 'Tasks from api',
    description: 'Tasks generated from the API.',
    teamLabel: 'API TEAM',
    tone: 'mint',
    source: 'api',
  },
  {
    id: 'website-refresh',
    name: 'Website refresh',
    description: 'Bring the new brand direction to every page.',
    teamLabel: 'DESIGN TEAM',
    tone: 'coral',
    source: 'local',
  },
  {
    id: 'content-calendar',
    name: 'Content calendar',
    description: 'Keep upcoming stories moving from idea to publish.',
    teamLabel: 'CONTENT TEAM',
    tone: 'violet',
    source: 'local',
  },
]

export const boards = initialBoards
