import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

let refreshPromise = null

function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = api.post('/auth/refresh').finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

function notifySessionExpired() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth:session-expired'))
  }
}

function shouldSkipRefresh(url = '') {
  const normalizedPath = url.replace(/^\/+/, '').replace(/^api\//, '').split('?')[0]
  return [
    'auth/signin',
    'auth/signup',
    'auth/refresh',
    'auth/refresh-token',
    'auth/signout',
  ].includes(normalizedPath)
}

function isAccessTokenError(error) {
  const message = error.response?.data?.msg
  return message === 'Invalid or expired token!' || message === 'ReLogin required'
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isUnauthorized = error.response?.status === 401
    const skipRefresh = shouldSkipRefresh(originalRequest?.url)
    const shouldRefresh = isAccessTokenError(error)

    if (isUnauthorized && shouldRefresh && originalRequest && !originalRequest._retry && !skipRefresh) {
      originalRequest._retry = true

      try {
        await refreshAccessToken()
        return api(originalRequest)
      } catch (refreshError) {
        notifySessionExpired()
        error = refreshError
      }
    }

    const payload = error.response?.data || {}
    const details = payload.error?.map((issue) => issue.message).join(' ')
    const message = details || payload.msg || payload.message || 'Something went wrong. Please try again.'
    const requestError = new Error(message)
    requestError.status = error.response?.status
    return Promise.reject(requestError)
  }
)

async function request(path, options = {}) {
  const normalizedPath = path.replace(/^\/+/, '')

  const response = await api.request({
    url: normalizedPath,
    method: options?.method || 'POST',
    data: options?.body,
    headers: options?.headers,
    params: options?.params,
  })

  return response.data
}
export default request