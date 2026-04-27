import client from './client'

export const authApi = {
  login: (email: string, password: string) =>
    client.post('/auth/login', { email, password }),
  signup: (name: string, email: string, password: string) =>
    client.post('/auth/signup', { name, email, password }),
  me: () => client.get('/auth/me'),
}
