import http from './http'

export const TaskRunsAPI = {
  trigger(taskId) {
    return http.post(`/runs/task/${taskId}`)
  },
  cancel(id) {
    return http.post(`/runs/${id}/cancel`)
  },
  listByTask(taskId, params) {
    return http.get(`/runs/task/${taskId}`, { params })
  },
  detail(id) {
    return http.get(`/runs/${id}`)
  }
}