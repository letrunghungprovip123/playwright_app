import http from './http'

export const TaskParamsAPI = {
  list(taskId) {
    return http.get(`/tasks/${taskId}/params`)
  },
  create(taskId, data) {
    return http.post(`/tasks/${taskId}/params`, data)
  },
  update(id, data) {
    return http.patch(`/task-params/${id}`, data)
  },
  delete(id) {
    return http.delete(`/task-params/${id}`)
  }
}
