import type { Task, TaskColumnDefinition } from '../types/task'

export const taskColumns: TaskColumnDefinition[] = [
  { id: 'todo', label: 'To Do', tone: 'amber' },
  { id: 'in-progress', label: 'In Progress', tone: 'blue' },
  { id: 'done', label: 'Done', tone: 'green' },
]

export const initialTasksByBoard: Record<string, Task[]> = {
  'product-launch': [
    {
      id: 'task-1',
      title: 'Map the onboarding journey',
      description: 'Outline the first-run experience from signup to first value.',
      priority: 'High',
      status: 'todo',
    },
    {
      id: 'task-2',
      title: 'Collect customer feedback',
      description: 'Review notes from the latest five customer interviews.',
      priority: 'Medium',
      status: 'todo',
    },
    {
      id: 'task-3',
      title: 'Build the component library',
      description: 'Create reusable buttons, fields, and navigation elements.',
      priority: 'High',
      status: 'in-progress',
    },
    {
      id: 'task-4',
      title: 'Draft launch announcement',
      description: 'Prepare a short product update for the community channel.',
      priority: 'Low',
      status: 'in-progress',
    },
    {
      id: 'task-5',
      title: 'Set up project workspace',
      description: 'Create the shared space and invite the core team.',
      priority: 'Low',
      status: 'done',
    },
  ],
  'website-refresh': [],
  'content-calendar': [],
}