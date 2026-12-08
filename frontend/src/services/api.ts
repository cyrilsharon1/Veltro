import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { clearAuthSession, getAccessToken, getRefreshToken, readTokens, saveAuthSession } from '../features/auth/authSession'

const baseUrl = import.meta.env['VITE_API_BASE_URL'] ?? 'http://localhost:5000/api/v1'
const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers) => {
    const accessToken = getAccessToken()
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
    return headers
  },
})

const baseQueryWithRefresh: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions)
  if (result.error?.status !== 401) return result

  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    clearAuthSession()
    api.dispatch(veltroApi.util.resetApiState())
    return result
  }

  const refreshed = await rawBaseQuery(
    { url: '/auth/refresh', method: 'POST', body: { refreshToken } },
    api,
    extraOptions,
  )
  const tokens = readTokens(refreshed.data)
  if (!tokens) {
    clearAuthSession()
    api.dispatch(veltroApi.util.resetApiState())
    return result
  }

  saveAuthSession(tokens)
  result = await rawBaseQuery(args, api, extraOptions)
  return result
}

export const veltroApi = createApi({
  reducerPath: 'veltroApi',
  baseQuery: baseQueryWithRefresh,
  tagTypes: ['Wallet', 'Transaction', 'Profile', 'Account', 'Card', 'Bill', 'Savings', 'SavingsGoal', 'FixedDeposit', 'Loan', 'LoanProduct', 'Lending', 'LendingAgreement', 'Beneficiary', 'Notification', 'Support', 'Session', 'Admin'],
  endpoints: () => ({}),
})
