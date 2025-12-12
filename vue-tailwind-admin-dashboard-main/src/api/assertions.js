import http from './http'

export const AssertionsAPI = {
  list(taskId) {
    return http.get(`/tasks/${taskId}/assertions`)
  },

  create(taskId, data) {
    return http.post(`/tasks/${taskId}/assertions`, data)
  },

  update(taskId, id, data) {
    return http.patch(`/tasks/${taskId}/assertions/${id}`, data)
  },

  delete(taskId, id) {
    return http.delete(`/tasks/${taskId}/assertions/${id}`)
  },

  // ⭐ Lấy assertion theo RUN ID
  listTestByRunId(taskId, runId) {
    return http.get(`/tasks/${taskId}/assertions/${runId}`)
  },
}
