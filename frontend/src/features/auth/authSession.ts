const ACCESS_TOKEN_KEY = 'veltro.access-token'
const REFRESH_TOKEN_KEY = 'veltro.refresh-token'

export type AuthTokens = {
  accessToken: string
  refreshToken: string
}

export function getAccessToken() {
  return typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken() {
  return typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem(REFRESH_TOKEN_KEY)
}

export function saveAuthSession(tokens: AuthTokens) {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken)
  sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken)
}

export function clearAuthSession() {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY)
  sessionStorage.removeItem(REFRESH_TOKEN_KEY)
}

export function hasAuthSession() {
  return Boolean(getAccessToken() && getRefreshToken())
}

export function readTokens(value: unknown): AuthTokens | null {
  if (typeof value !== 'object' || value === null || !('data' in value)) return null
  const data = value.data
  if (
    typeof data !== 'object' || data === null ||
    !('accessToken' in data) || typeof data.accessToken !== 'string' ||
    !('refreshToken' in data) || typeof data.refreshToken !== 'string'
  ) return null
  return { accessToken: data.accessToken, refreshToken: data.refreshToken }
}
