// The only place where the frontend talks to the backend.
// It adds the login token and turns every error into the same simple object.
import axios from 'axios'

const TOKEN_KEY = 'eldorado.token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiFailure extends Error {
  constructor({ status, code, message, data }) {
    super(message)
    this.status = status
    this.code = code
    this.data = data ?? null // extra information, for example the ID of an existing order
    this.fields = data?.fields ?? {} // errors next to form fields
  }
}

export const http = axios.create({ baseURL: '/api', timeout: 15000 })

http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// The router sets this function. It sends the user to the login page when a session ends.
let onSessionEnd = () => {}
export function setSessionEndHandler(handler) {
  onSessionEnd = handler
}

http.interceptors.response.use(
  // Success: hand over only the "data" part of { code, message, data }
  (response) => response.data?.data ?? null,

  (error) => {
    const body = error.response?.data
    const status = error.response?.status ?? 0

    if (status === 401 && tokenStorage.get()) {
      tokenStorage.clear()
      onSessionEnd()
    }

    const message =
      body?.message ??
      (status === 0 || status >= 502
        ? 'The server does not answer. Check your connection and try again.'
        : 'Something went wrong. Please try again.')

    return Promise.reject(new ApiFailure({ status, code: body?.code, message, data: body?.data }))
  },
)
