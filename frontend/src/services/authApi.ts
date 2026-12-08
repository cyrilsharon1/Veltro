import { veltroApi } from './api'
import type { AuthTokens } from '../features/auth/authSession'

type ApiEnvelope<T> = { success: boolean; message: string; data: T }
type Credentials = { email: string; password: string }
type RegistrationDetails = Credentials & { fullName: string; phone: string }
export type WalletSummary = { availableBalance: number; pendingBalance: number; isFrozen: boolean; reconciled: boolean }
export type AccountSummary = { accountNumber: string; status: 'active' | 'suspended'; createdAt: string }
export type UserProfile = { id: string; fullName: string; email: string; phone: string; role: string; dateOfBirth?: string | null; hasNin: boolean; profileImage?: string | null; pinSet: boolean; profileComplete: boolean }
export type TransactionSummary = {
  id: string
  reference: string
  type: string
  category: string
  direction: 'in' | 'out'
  amount: number
  status: string
  description?: string
  date: string
}
export type TransactionPage = { page: number; items: TransactionSummary[] }
export type CardBrand = 'visa' | 'mastercard'
export type VirtualCardSummary = { id: string; brand: CardBrand; maskedPan: string; expiryMonth: number; expiryYear: number; status: 'active' | 'frozen' | 'cancelled'; spendingLimit: number }
export type TransactionReceipt = { brand?: string; id: string; reference: string; type?: string; category?: string; direction?: 'in' | 'out'; amount: number; fee: number; total: number; status: string; description?: string; sender?: string | { name?: string; accountNumber?: string } | null; recipient?: string | { name?: string; accountNumber?: string } | null; balanceBefore: number; balanceAfter: number; date: string }
export type ApiRecord = Record<string, unknown> & { _id?: string; id?: string }
type AdminPage = { page: number; items: ApiRecord[] }
export type TransactionQuery = number | { page?: number; type?: string; category?: string; status?: string; search?: string }

const unwrap = <T,>(response: ApiEnvelope<T>) => response.data

export const authApi = veltroApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<AuthTokens, Credentials>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: unwrap<AuthTokens>,
    }),
    register: build.mutation<AuthTokens, RegistrationDetails>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      transformResponse: unwrap<AuthTokens>,
    }),
    forgotPassword: build.mutation<unknown, { email: string }>({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', body }),
      transformResponse: unwrap<unknown>,
    }),
    resetPassword: build.mutation<unknown, { token: string; password: string }>({ query: (body) => ({ url: '/auth/reset-password', method: 'POST', body }), transformResponse: unwrap<unknown> }),
    logout: build.mutation<unknown, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    wallet: build.query<WalletSummary, void>({
      query: () => '/wallet',
      transformResponse: unwrap<WalletSummary>,
      providesTags: ['Wallet'],
    }),
    account: build.query<AccountSummary | null, void>({
      query: () => '/accounts/me',
      transformResponse: unwrap<AccountSummary | null>,
      providesTags: ['Account'],
    }),
    profile: build.query<UserProfile, void>({
      query: () => '/users/me',
      transformResponse: unwrap<UserProfile>,
      providesTags: ['Profile'],
    }),
    transactions: build.query<TransactionPage, TransactionQuery>({
      query: (input) => {
        const filters = typeof input === 'number' ? { page: input } : input
        const params = new URLSearchParams()
        for (const [name, value] of Object.entries(filters)) if (value) params.set(name, String(value))
        return `/transactions?${params.toString()}`
      },
      transformResponse: unwrap<TransactionPage>,
      providesTags: ['Transaction'],
    }),
    transactionReceipt: build.query<TransactionReceipt, string>({
      query: (id) => `/transactions/${encodeURIComponent(id)}/receipt`,
      transformResponse: unwrap<TransactionReceipt>,
    }),
    addFunds: build.mutation<TransactionReceipt, { amount: number; idempotencyKey: string }>({
      query: ({ amount, idempotencyKey }) => ({ url: '/deposits/demo', method: 'POST', body: { amount }, headers: { 'Idempotency-Key': idempotencyKey } }),
      transformResponse: unwrap<TransactionReceipt>,
      invalidatesTags: ['Wallet', 'Transaction'],
    }),
    cards: build.query<VirtualCardSummary[], void>({
      query: () => '/cards',
      transformResponse: unwrap<VirtualCardSummary[]>,
      providesTags: ['Card'],
    }),
    createCard: build.mutation<VirtualCardSummary, { brand: CardBrand; spendingLimit?: number }>({
      query: (body) => ({ url: '/cards', method: 'POST', body }),
      transformResponse: unwrap<VirtualCardSummary>,
      invalidatesTags: ['Card'],
    }),
    updateCard: build.mutation<VirtualCardSummary, { id: string; status?: 'active' | 'frozen' | 'cancelled'; spendingLimit?: number }>({
      query: ({ id, ...body }) => ({ url: `/cards/${id}`, method: 'PATCH', body }),
      transformResponse: unwrap<VirtualCardSummary>,
      invalidatesTags: ['Card'],
    }),
    withdrawFunds: build.mutation<TransactionReceipt, { amount: number; pin: string; idempotencyKey: string }>({
      query: ({ amount, pin, idempotencyKey }) => ({ url: '/withdrawals/demo', method: 'POST', body: { amount, pin }, headers: { 'Idempotency-Key': idempotencyKey } }),
      transformResponse: unwrap<TransactionReceipt>, invalidatesTags: ['Wallet', 'Transaction'],
    }),
    verifyRecipient: build.query<ApiRecord, string>({ query: (accountNumber) => `/transfers/verify/${encodeURIComponent(accountNumber)}`, transformResponse: unwrap<ApiRecord> }),
    transferFunds: build.mutation<TransactionReceipt, { accountNumber: string; amount: number; pin: string; narration?: string; idempotencyKey: string }>({
      query: ({ idempotencyKey, ...body }) => ({ url: '/transfers/internal', method: 'POST', body, headers: { 'Idempotency-Key': idempotencyKey } }),
      transformResponse: unwrap<TransactionReceipt>, invalidatesTags: ['Wallet', 'Transaction'],
    }),
    interbankStatus: build.query<ApiRecord, void>({ query: () => '/transfers/interbank', transformResponse: unwrap<ApiRecord> }),
    billHistory: build.query<ApiRecord[], void>({ query: () => '/bills', transformResponse: unwrap<ApiRecord[]> }),
    payBill: build.mutation<TransactionReceipt, { category: string; billerCode: string; customerReference: string; amount: number; pin: string; idempotencyKey: string }>({
      query: ({ idempotencyKey, ...body }) => ({ url: '/bills/pay', method: 'POST', body, headers: { 'Idempotency-Key': idempotencyKey } }),
      transformResponse: unwrap<TransactionReceipt>, invalidatesTags: ['Wallet', 'Transaction', 'Bill'],
    }),
    savingsAccounts: build.query<ApiRecord[], void>({ query: () => '/savings', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Savings'] }),
    createSavingsAccount: build.mutation<ApiRecord, { name: string }>({ query: (body) => ({ url: '/savings', method: 'POST', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Savings'] }),
    contributeSavings: build.mutation<TransactionReceipt, { id: string; amount: number; idempotencyKey: string }>({ query: ({ id, amount, idempotencyKey }) => ({ url: `/savings/${id}/contribute`, method: 'POST', body: { amount }, headers: { 'Idempotency-Key': idempotencyKey } }), transformResponse: unwrap<TransactionReceipt>, invalidatesTags: ['Savings', 'Wallet', 'Transaction'] }),
    withdrawSavings: build.mutation<TransactionReceipt, { id: string; amount: number; idempotencyKey: string }>({ query: ({ id, amount, idempotencyKey }) => ({ url: `/savings/${id}/withdraw`, method: 'POST', body: { amount }, headers: { 'Idempotency-Key': idempotencyKey } }), transformResponse: unwrap<TransactionReceipt>, invalidatesTags: ['Savings', 'Wallet', 'Transaction'] }),
    savingsGoals: build.query<ApiRecord[], void>({ query: () => '/savings/goals/list', transformResponse: unwrap<ApiRecord[]>, providesTags: ['SavingsGoal'] }),
    createSavingsGoal: build.mutation<ApiRecord, { name: string; targetAmount: number; targetDate?: string; automaticRule?: { enabled: boolean; amount: number; frequency: 'daily' | 'weekly' | 'monthly' } }>({ query: (body) => ({ url: '/savings/goals', method: 'POST', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['SavingsGoal'] }),
    fixedDeposits: build.query<ApiRecord[], void>({ query: () => '/fixed-deposits', transformResponse: unwrap<ApiRecord[]>, providesTags: ['FixedDeposit'] }),
    createFixedDeposit: build.mutation<ApiRecord, { amount: number; annualRatePercent: number; termDays: number }>({ query: (body) => ({ url: '/fixed-deposits', method: 'POST', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['FixedDeposit', 'Wallet'] }),
    loanProducts: build.query<ApiRecord[], void>({ query: () => '/loans/products', transformResponse: unwrap<ApiRecord[]>, providesTags: ['LoanProduct'] }),
    loanApplications: build.query<ApiRecord[], void>({ query: () => '/loans/applications', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Loan'] }),
    applyForLoan: build.mutation<ApiRecord, { productId: string; amount: number }>({ query: (body) => ({ url: '/loans/applications', method: 'POST', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Loan'] }),
    loans: build.query<ApiRecord[], void>({ query: () => '/loans', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Loan'] }),
    repayLoan: build.mutation<ApiRecord, { id: string; amount: number; idempotencyKey: string }>({ query: ({ id, amount, idempotencyKey }) => ({ url: `/loans/${id}/repay`, method: 'POST', body: { amount }, headers: { 'Idempotency-Key': idempotencyKey } }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Loan', 'Wallet', 'Transaction'] }),
    lendingOffers: build.query<ApiRecord[], void>({ query: () => '/lending/offers', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Lending'] }),
    createLendingOffer: build.mutation<ApiRecord, { amount: number; annualRatePercent: number; termDays: number }>({ query: (body) => ({ url: '/lending/offers', method: 'POST', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Lending'] }),
    acceptLendingOffer: build.mutation<ApiRecord, string>({ query: (id) => ({ url: `/lending/offers/${id}/accept`, method: 'POST' }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Lending', 'LendingAgreement', 'Wallet'] }),
    lendingAgreements: build.query<ApiRecord[], void>({ query: () => '/lending/agreements', transformResponse: unwrap<ApiRecord[]>, providesTags: ['LendingAgreement'] }),
    beneficiaries: build.query<ApiRecord[], void>({ query: () => '/beneficiaries', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Beneficiary'] }),
    createBeneficiary: build.mutation<ApiRecord, { name: string; accountNumber: string; bankName?: string; nickname?: string }>({ query: (body) => ({ url: '/beneficiaries', method: 'POST', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Beneficiary'] }),
    deleteBeneficiary: build.mutation<void, string>({ query: (id) => ({ url: `/beneficiaries/${id}`, method: 'DELETE' }), invalidatesTags: ['Beneficiary'] }),
    notifications: build.query<ApiRecord[], void>({ query: () => '/notifications', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Notification'] }),
    markNotificationsRead: build.mutation<void, string | void>({ query: (id) => ({ url: id ? `/notifications/${id}/read` : '/notifications/read', method: 'PATCH' }), invalidatesTags: ['Notification'] }),
    supportTickets: build.query<ApiRecord[], void>({ query: () => '/support/tickets', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Support'] }),
    createSupportTicket: build.mutation<ApiRecord, { subject: string; message: string; category: 'account' | 'transaction' | 'loan' | 'card' | 'general' }>({ query: (body) => ({ url: '/support/tickets', method: 'POST', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Support'] }),
    analytics: build.query<ApiRecord, void>({ query: () => '/analytics', transformResponse: unwrap<ApiRecord> }),
    budgetAnalytics: build.query<ApiRecord, void>({ query: () => '/analytics/budget', transformResponse: unwrap<ApiRecord> }),
    updateProfile: build.mutation<UserProfile, { fullName?: string; phone?: string; dateOfBirth?: string; nin?: string; profileImage?: string }>({ query: (body) => ({ url: '/users/me', method: 'PATCH', body }), transformResponse: unwrap<UserProfile>, invalidatesTags: ['Profile'] }),
    setPin: build.mutation<void, { pin: string }>({ query: (body) => ({ url: '/auth/set-pin', method: 'POST', body }), invalidatesTags: ['Profile'] }),
    verifyPin: build.mutation<void, { pin: string }>({ query: (body) => ({ url: '/auth/verify-pin', method: 'POST', body }) }),
    changePin: build.mutation<void, { currentPin: string; newPin: string }>({ query: (body) => ({ url: '/auth/change-pin', method: 'POST', body }) }),
    verifyEmail: build.mutation<void, { code: string }>({ query: (body) => ({ url: '/auth/verify-email', method: 'POST', body }) }),
    verifyPhone: build.mutation<void, { code: string }>({ query: (body) => ({ url: '/auth/verify-phone', method: 'POST', body }) }),
    changePassword: build.mutation<void, { currentPassword: string; newPassword: string }>({ query: (body) => ({ url: '/auth/change-password', method: 'POST', body }) }),
    authSessions: build.query<ApiRecord[], void>({ query: () => '/auth/sessions', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Session'] }),
    revokeSession: build.mutation<void, string>({ query: (id) => ({ url: `/auth/sessions/${id}`, method: 'DELETE' }), invalidatesTags: ['Session'] }),
    adminDashboard: build.query<ApiRecord, void>({ query: () => '/admin/dashboard', transformResponse: unwrap<ApiRecord>, providesTags: ['Admin'] }),
    adminUsers: build.query<AdminPage, number>({ query: (page) => `/admin/users?page=${page}`, transformResponse: unwrap<AdminPage>, providesTags: ['Admin'] }),
    adminSetUserStatus: build.mutation<ApiRecord, { id: string; status: 'active' | 'suspended' }>({ query: ({ id, status }) => ({ url: `/admin/users/${id}/status`, method: 'PATCH', body: { status } }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Admin'] }),
    adminLoanApplications: build.query<ApiRecord[], void>({ query: () => '/admin/loan-applications', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Admin'] }),
    adminDecideLoan: build.mutation<ApiRecord, { id: string; status: 'approved' | 'rejected'; note?: string }>({ query: ({ id, ...body }) => ({ url: `/admin/loan-applications/${id}/decision`, method: 'PATCH', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Admin', 'Loan'] }),
    adminCreateLoanProduct: build.mutation<ApiRecord, { name: string; minimumAmount: number; maximumAmount: number; annualRatePercent: number; termDays: number }>({ query: (body) => ({ url: '/admin/loan-products', method: 'POST', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Admin', 'LoanProduct'] }),
    adminReports: build.query<ApiRecord, void>({ query: () => '/admin/reports', transformResponse: unwrap<ApiRecord> }),
    adminAuditLogs: build.query<AdminPage, number>({ query: (page) => `/admin/audit-logs?page=${page}`, transformResponse: unwrap<AdminPage> }),
    adminSupportTickets: build.query<ApiRecord[], void>({ query: () => '/admin/support-tickets', transformResponse: unwrap<ApiRecord[]>, providesTags: ['Admin'] }),
    adminUpdateSupportTicket: build.mutation<ApiRecord, { id: string; status?: 'open' | 'pending' | 'resolved' | 'closed'; response?: string }>({ query: ({ id, ...body }) => ({ url: `/admin/support-tickets/${id}`, method: 'PATCH', body }), transformResponse: unwrap<ApiRecord>, invalidatesTags: ['Admin'] }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useLogoutMutation,
  useWalletQuery,
  useAccountQuery,
  useProfileQuery,
  useTransactionsQuery,
  useLazyTransactionReceiptQuery,
  useAddFundsMutation,
  useCardsQuery,
  useCreateCardMutation,
  useUpdateCardMutation,
  useWithdrawFundsMutation,
  useVerifyRecipientQuery,
  useLazyVerifyRecipientQuery,
  useTransferFundsMutation,
  useInterbankStatusQuery,
  useBillHistoryQuery,
  usePayBillMutation,
  useSavingsAccountsQuery,
  useCreateSavingsAccountMutation,
  useContributeSavingsMutation,
  useWithdrawSavingsMutation,
  useSavingsGoalsQuery,
  useCreateSavingsGoalMutation,
  useFixedDepositsQuery,
  useCreateFixedDepositMutation,
  useLoanProductsQuery,
  useLoanApplicationsQuery,
  useApplyForLoanMutation,
  useLoansQuery,
  useRepayLoanMutation,
  useLendingOffersQuery,
  useCreateLendingOfferMutation,
  useAcceptLendingOfferMutation,
  useLendingAgreementsQuery,
  useBeneficiariesQuery,
  useCreateBeneficiaryMutation,
  useDeleteBeneficiaryMutation,
  useNotificationsQuery,
  useMarkNotificationsReadMutation,
  useSupportTicketsQuery,
  useCreateSupportTicketMutation,
  useAnalyticsQuery,
  useBudgetAnalyticsQuery,
  useUpdateProfileMutation,
  useSetPinMutation,
  useVerifyPinMutation,
  useChangePinMutation,
  useVerifyEmailMutation,
  useVerifyPhoneMutation,
  useChangePasswordMutation,
  useAuthSessionsQuery,
  useRevokeSessionMutation,
  useAdminDashboardQuery,
  useAdminUsersQuery,
  useAdminSetUserStatusMutation,
  useAdminLoanApplicationsQuery,
  useAdminDecideLoanMutation,
  useAdminCreateLoanProductMutation,
  useAdminReportsQuery,
  useAdminAuditLogsQuery,
  useAdminSupportTicketsQuery,
  useAdminUpdateSupportTicketMutation,
} = authApi
