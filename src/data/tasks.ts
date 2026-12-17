import type { TaskColumnDefinition } from '../types/task'

export const taskColumns: TaskColumnDefinition[] = [
  { id: 'todo', label: 'To Do', tone: 'amber' },
  { id: 'in-progress', label: 'In Progress', tone: 'blue' },
  { id: 'done', label: 'Done', tone: 'green' },
]
