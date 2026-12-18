import { z } from 'zod'

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a task name.')
    .max(100, 'Task name must be 100 characters or fewer.'),
  description: z.string().trim().max(300, 'Description must be 300 characters or fewer.'),
  priority: z.enum(['Low', 'Medium', 'High']),
  status: z.enum(['todo', 'in-progress', 'done']),
  userId: z.number().int().positive('Choose an assignee.'),
})

export type TaskFormValues = z.infer<typeof taskFormSchema>
