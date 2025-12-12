import http from './http'

export const TargetSitesAPI = {
  list(search) {
    const params = {}
    if (search) params.search = search

    // http.get('/target-sites').then((data) => console.log(data)).catch((err) => console.log(err))
    return http.get('/target-sites')
  },

  create(data) {
    return http.post('/target-sites', data)
  },
  detail(id) {
    return http.get(`/target-sites/${id}`)
  },
  update(id, data) {
    return http.patch(`/target-sites/${id}`, data)
  },
  delete(id) {
    return http.delete(`/target-sites/${id}`)
  },
}
