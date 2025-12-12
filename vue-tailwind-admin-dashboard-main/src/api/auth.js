import http from './http'

export const AuthAPI = {
  login(data) {
    return http.post('/auth/login', data)
  },
  signup(data) {
    return http.post('/auth/signup', data)
  },
  me() {
    return http.get('/auth/me')
  }
}
