import http from './http'

export const RunFilesAPI = {
  list(runId) {
    return http.get(`/runs/${runId}/files`)
  },
  upload(runId, file, file_type, label) {
    const form = new FormData()
    form.append('file', file)
    form.append('file_type', file_type)
    form.append('label', label || '')
    return http.post(`/runs/${runId}/files`, form)
  },
  delete(runId) {
    return http.delete(`/runs/${runId}/files`)
  }
}
