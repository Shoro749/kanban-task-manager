import type { Board } from '../types/board'

export const boards: Board[] = [
  {
    id: 'product-launch',
    name: 'Product launch',
    description: 'Plan, track, and ship something great together.',
    teamLabel: 'PRODUCT TEAM',
    tone: 'mint',
  },
  {
    id: 'website-refresh',
    name: 'Website refresh',
    description: 'Bring the new brand direction to every page.',
    teamLabel: 'DESIGN TEAM',
    tone: 'coral',
  },
  {
    id: 'content-calendar',
    name: 'Content calendar',
    description: 'Keep upcoming stories moving from idea to publish.',
    teamLabel: 'CONTENT TEAM',
    tone: 'violet',
  },
]
