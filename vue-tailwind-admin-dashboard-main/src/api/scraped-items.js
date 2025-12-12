import http from './http'

export const ScrapedItemsAPI = {
  list(runId) {
    return http.get(`/runs/${runId}/items`)
  },
  delete(runId) {
    return http.delete(`/runs/${runId}/items`)
  }
}
