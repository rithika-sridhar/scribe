import client from './client'

export const tasksApi = {
  list: (projectId?: string, queue?: string) =>
    client.get('/tasks', { params: { projectId, queue } }),
  get: (id: string) => client.get(`/tasks/${id}`),
  next: (projectId: string, queue = 'L0') =>
    client.get(`/tasks/next`, { params: { projectId, queue } }),
  submit: (id: string, data: unknown) =>
    client.post(`/tasks/${id}/submit`, data),
  review: (id: string, data: unknown) =>
    client.post(`/tasks/${id}/review`, data),
  create: (data: unknown) => client.post('/tasks', data),
}
