import http from './http'

export const TasksAPI = {
  list(params) {
    return http.get('/tasks', { params })
  },
  create(data) {
    return http.post('/tasks', data)
  },
  detail(id) {
    return http.get(`/tasks/${id}`)
  },
  update(id, data) {
    return http.patch(`/tasks/${id}`, data)
  }
}

