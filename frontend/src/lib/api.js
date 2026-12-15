import axios from 'axios'

// Small conveniences only. Nothing that gives access is ever stored here.
export const storage = {
  get: (key) => { try { return localStorage.getItem(key) } catch { return null } },
  set: (key, value) => { try { localStorage.setItem(key, value) } catch { /* private mode */ } },
  remove: (...keys) => { try { keys.forEach(key => localStorage.removeItem(key)) } catch { /* private mode */ } }
}
// The first version of the app kept these where any script could read them
storage.remove('token', 'refreshToken', 'user', 'demoMode')

// The access token lives in memory and lasts 15 minutes. The refresh token is in
// an httpOnly cookie that only the server can read.
let accessToken = null
export const setAccessToken = (token) => { accessToken = token }

const APP_HEADER = { 'X-Requested-With': 'SafeTravel' }
const api = axios.create({ baseURL: '/api', headers: APP_HEADER })

// Requests that need a new token at the same time share one refresh
let refreshing = null
export const refresh = () => {
  refreshing ??= axios.post('/api/auth/refresh-token', null, { headers: APP_HEADER })
    .then(({ data }) => { accessToken = data.data.token; return data.data.user })
    .finally(() => { refreshing = null })
  return refreshing
}

api.interceptors.request.use(config => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

api.interceptors.response.use(
  response => response.data, // { success, message, data }
  async error => {
    const { config, response } = error
    if (response?.status === 401 && accessToken && !config.retried && !config.url.startsWith('/auth/')) {
      try { await refresh() } catch {
        accessToken = null
        window.dispatchEvent(new Event('signed-out'))
        throw new Error('Please log in again')
      }
      return api({ ...config, retried: true })
    }
    // Vite answers 500 with no JSON when the backend is not running
    const offline = !response || (response.status >= 500 && !response.data?.message)
    const friendly = new Error(offline ? 'Cannot reach the server. Check that the backend window is running.' : response.data?.message || 'Something went wrong')
    friendly.status = response?.status
    throw friendly
  }
)

export default api
