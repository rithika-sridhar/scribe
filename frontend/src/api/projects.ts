import client from './client'

export const projectsApi = {
  list: () => client.get('/projects'),
  get: (id: string) => client.get(`/projects/${id}`),
  create: (data: unknown) => client.post('/projects', data),
  update: (id: string, data: unknown) => client.put(`/projects/${id}`, data),
  delete: (id: string) => client.delete(`/projects/${id}`),
  assignUser: (id: string, email: string) =>
    client.post(`/projects/${id}/assign`, { email }),
}
