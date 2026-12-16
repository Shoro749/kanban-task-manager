export type TaskStatus = 'todo' | 'in-progress' | 'done'

export type TaskPriority = 'Low' | 'Medium' | 'High'

export type Task = {
  id: string
  title: string
  description: string
  priority: TaskPriority
  status: TaskStatus
}

export type TaskDraft = Omit<Task, 'id'>

export type TaskColumnDefinition = {
  id: TaskStatus
  label: string
  tone: string
}