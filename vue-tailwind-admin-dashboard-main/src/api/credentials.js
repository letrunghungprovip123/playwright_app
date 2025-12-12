import http from './http'

export const SiteCredentialsAPI = {
  listBySite(siteId) {
    return http.get(`/target-sites/${siteId}/credentials`)
  },
  create(siteId, data) {
    return http.post(`/target-sites/${siteId}/credentials`, data)
  },
  update(id, data) {
    return http.patch(`/site-credentials/${id}`, data)
  },
  delete(id) {
    return http.delete(`/site-credentials/${id}`)
  },

  listLoginAttempt(runId) {
    return http.get(`/login-attemps/${runId}`)
  },
}
