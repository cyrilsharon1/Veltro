import { useState } from 'react'
import { ArrowDownToLine, ArrowRight, ArrowRightLeft, ArrowUpRight, Bell, ChartNoAxesCombined, CircleHelp, Copy, CreditCard, Eye, EyeOff, FileClock, House, LogOut, PiggyBank, ReceiptText, ShieldCheck, WalletCards } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { clearAuthSession } from '../auth/authSession'
import { useAccountQuery, useLogoutMutation, useProfileQuery, useTransactionsQuery, useWalletQuery, useSavingsAccountsQuery, useSavingsGoalsQuery } from '../../services/authApi'
import { DepositDialog } from './DepositDialog'
import { MobileAppNavigation } from './MobileAppNavigation'
import { useAppDispatch } from '../../app/hooks'
import { veltroApi } from '../../services/api'

const navigation = [
  { label: 'Overview', icon: House, available: true },
  { label: 'My wallet', icon: WalletCards, to: '/app/wallet' },
  { label: 'Activity', icon: FileClock, to: '/app/activity' },
  { label: 'Transfers', icon: ArrowRightLeft, to: '/app/transfers' },
  { label: 'Pay bills', icon: ReceiptText, to: '/app/bills' },
  { label: 'Savings', icon: PiggyBank, to: '/app/savings' },
  { label: 'My cards', icon: CreditCard, available: true, to: '/app/cards' },
  { label: 'Loans', icon: WalletCards, to: '/app/loans' },
  { label: 'P2P lending', icon: ArrowRightLeft, to: '/app/lending' },
  { label: 'Beneficiaries', icon: WalletCards, to: '/app/beneficiaries' },
  { label: 'Analytics', icon: ChartNoAxesCombined, to: '/app/analytics' },
  { label: 'Notifications', icon: Bell, to: '/app/notifications' },
  { label: 'Support', icon: CircleHelp, to: '/app/support' },
  { label: 'Security & profile', icon: ShieldCheck, to: '/app/settings' },
]

const quickActions = [
  { label: 'Add funds', icon: ArrowDownToLine, to: '' },
  { label: 'Transfer', icon: ArrowRightLeft, to: '/app/transfers' },
  { label: 'Pay bills', icon: ReceiptText, to: '/app/bills' },
  { label: 'Savings', icon: PiggyBank, to: '/app/savings' },
]

const money = (amount: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2 }).format(amount)

export function DashboardPage() {
  const [isBalanceVisible, setIsBalanceVisible] = useState(true)
  const [isDepositOpen, setIsDepositOpen] = useState(false)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { data: profile, isLoading: profileLoading } = useProfileQuery()
  const { data: wallet, isLoading: walletLoading, isError: walletError, refetch: reloadWallet } = useWalletQuery()
  const { data: account, isLoading: accountLoading } = useAccountQuery()
  const { data: transactionPage, isLoading: transactionsLoading } = useTransactionsQuery(1)
  const { data: savingsAccounts = [], isLoading: savingsAccountsLoading, isError: savingsAccountsError } = useSavingsAccountsQuery()
  const { data: savingsGoals = [], isLoading: savingsGoalsLoading, isError: savingsGoalsError } = useSavingsGoalsQuery()
  const [logout] = useLogoutMutation()
  const date = new Intl.DateTimeFormat('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase()
  const transactions = transactionPage?.items ?? []
  const savingsTotal = savingsAccounts.reduce((sum, item) => sum + (Number(item['balance']) || 0), 0)
  const activeGoal = savingsGoals.find((goal) => goal['status'] === 'active')
  const activeGoalTarget = Number(activeGoal?.['targetAmount']) || 0
  const activeGoalSaved = Number(activeGoal?.['savedAmount']) || 0
  const goalProgress = activeGoalTarget > 0 ? Math.min(100, Math.round((activeGoalSaved / activeGoalTarget) * 100)) : 0

  async function copyAccountNumber() {
    if (!account?.accountNumber) return
    try {
      await navigator.clipboard.writeText(account.accountNumber)
      toast.success('Account number copied.')
    } catch {
      toast.error('Could not copy the account number on this device.')
    }
  }

  async function signOut() {
    try { await logout().unwrap() } catch { /* Clear the local session even if the server is unavailable. */ }
    dispatch(veltroApi.util.resetApiState())
    clearAuthSession()
    navigate('/', { replace: true })
  }

  return (
    <div className="bank-app-shell">
      <aside className="bank-sidebar">
        <Link className="wordmark bank-wordmark" to="/app" aria-label="Veltro dashboard"><span>veltro<span className="wordmark-period">.</span></span></Link>
        <div className="sidebar-caption">YOUR SPACE</div>
        <nav className="bank-navigation" aria-label="Banking navigation">{navigation.map((item) => { const Icon = item.icon; return 'to' in item && item.to ? <Link className="bank-nav-item" key={item.label} to={item.to}><Icon size={18} strokeWidth={1.8} /><span>{item.label}</span></Link> : <button aria-current="page" className="bank-nav-item is-current" key={item.label} type="button" onClick={() => navigate('/app')}><Icon size={18} strokeWidth={1.8} /><span>{item.label}</span></button> })}</nav>
        {profile?.role === 'admin' || profile?.role === 'finance' ? <Link className="bank-nav-item admin-nav-link" to="/admin"><ShieldCheck size={18} /><span>Admin console</span></Link> : null}
        <div className="sidebar-spacer" />
        <div className="sidebar-security"><span><ShieldCheck size={17} /></span><div><strong>Account security</strong><small>Wallet and account controls</small></div></div>
        <button className="sign-out-button" type="button" onClick={signOut}><LogOut size={17} /><span>Sign out</span></button>
        <div className="sidebar-bottom"><span>VELTRO / FINANCIAL</span><span>v0.1</span></div>
      </aside>

      <main className="bank-main">
        <header className="bank-topbar"><div className="breadcrumb"><Link to="/">Veltro</Link><span>/</span><strong>Overview</strong></div><div className="topbar-actions"><span className="account-status"><span /> {walletLoading || accountLoading ? 'Checking account' : walletError || !account ? 'Account unavailable' : wallet?.isFrozen ? 'Wallet frozen' : account.status === 'active' ? 'Account active' : 'Account suspended'}</span><Link className="icon-control notification-control" to="/app/notifications" aria-label="Open notifications"><Bell size={18} /></Link><span className="user-avatar" aria-label={profile?.fullName ?? 'Account'}>{profile?.profileImage ? <img src={profile.profileImage} alt="" /> : profile?.fullName?.charAt(0).toUpperCase() ?? 'V'}</span><button className="topbar-exit" type="button" onClick={signOut}><LogOut size={15} /><span>Sign out</span></button></div></header>

        <div className="dashboard-content">
          <section className="dashboard-heading"><div><div className="page-eyebrow">{date} <span /> ACCOUNT OVERVIEW</div><h1>{profileLoading ? 'Loading your account…' : `Welcome${profile?.fullName ? `, ${profile.fullName.split(' ')[0]}` : ''}.`}</h1><p>Here’s an overview from your Veltro account.</p></div><Link className="help-link" to="/app/support"><CircleHelp size={16} /><span>Help & support</span></Link></section>

          <div className="account-notice"><span className="notice-icon"><ShieldCheck size={17} /></span><p><strong>Your account, at a glance.</strong> Manage your wallet, cards and everyday financial activity from one place.</p><span className="notice-tag">VELTRO ACCOUNT</span></div>

          <section className="dashboard-grid" aria-label="Account overview">
            <article className="balance-panel"><div className="balance-panel-orb" aria-hidden="true" /><div className="balance-panel-head"><span className="balance-label">AVAILABLE WALLET BALANCE</span><span className="balance-currency">NGN <span>₦</span></span></div>
              {walletLoading ? <div className="dashboard-skeleton balance-skeleton" aria-label="Loading wallet balance" /> : walletError ? <div className="wallet-error"><strong>Could not load your wallet.</strong><button type="button" onClick={() => void reloadWallet()}>Try again</button></div> : <div className="balance-value-row"><p className="balance-value">{isBalanceVisible ? money(wallet?.availableBalance ?? 0) : '₦••••••'}</p><button className="balance-visibility" type="button" onClick={() => setIsBalanceVisible((visible) => !visible)} aria-label={isBalanceVisible ? 'Hide balance' : 'Show balance'}>{isBalanceVisible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>}
              <div className="balance-panel-foot"><div><span>ACCOUNT NUMBER</span>{accountLoading ? <strong>Loading account…</strong> : account?.accountNumber ? <strong>{account.accountNumber}<button type="button" onClick={() => void copyAccountNumber()} aria-label="Copy account number"><Copy size={14} /></button></strong> : <strong>Account number unavailable</strong>}</div><span className="account-state"><i /> {account?.status ?? 'Account'}</span></div>
            </article>

            <article className="quick-actions-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Manage your wallet and account tools.</p></div><span className="lock-label"><ShieldCheck size={13} /> VELTRO ONLY</span></div><div className="quick-action-grid">{quickActions.map(({ label, icon: Icon, to }) => <button className="quick-action" type="button" key={label} onClick={to ? () => navigate(to) : () => setIsDepositOpen(true)}><span><Icon size={18} /></span><strong>{label}</strong><small>Open</small></button>)}</div><div className="actions-note"><span className="mini-lock"><ShieldCheck size={13} /></span><span>Wallet changes are recorded by the Veltro API.</span></div></article>
          </section>

          <section className="lower-grid"><article className="content-panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Your latest wallet transactions.</p></div><Link className="view-all-button" to="/app/activity">View all <ArrowUpRight size={14} /></Link></div>
            {transactionsLoading ? <div className="activity-loading" role="status">Loading account activity…</div> : transactions.length ? <div className="transaction-list">{transactions.slice(0, 4).map((transaction) => <div className="transaction-row" key={transaction.id}><span className={`transaction-direction ${transaction.direction}`}>{transaction.direction === 'in' ? <ArrowDownToLine size={16} /> : <ArrowUpRight size={16} />}</span><span className="transaction-description"><strong>{transaction.description || transaction.category}</strong><small>{transaction.category} · {new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' }).format(new Date(transaction.date))}</small></span><span className={`transaction-amount ${transaction.direction}`}>{transaction.direction === 'in' ? '+' : '−'}{money(transaction.amount)}<small>{transaction.status}</small></span></div>)}</div> : <div className="empty-state"><span className="empty-icon"><ReceiptText size={21} /></span><strong>No activity yet</strong><p>Your transactions will appear here after backend-confirmed activity.</p></div>}
          </article><article className="content-panel goals-panel"><div className="panel-heading"><div><h2>Plan your goals</h2><p>Your Veltro savings overview.</p></div><span className="goal-count"><PiggyBank size={15} /></span></div>{savingsAccountsLoading||savingsGoalsLoading?<div className="goal-empty"><span className="goal-illustration"><PiggyBank size={24} /></span><p>Loading your savings…</p></div>:savingsAccountsError||savingsGoalsError?<div className="goal-empty"><span className="goal-illustration"><PiggyBank size={24} /></span><p>Couldn’t load your savings</p><small>Open Savings to retry.</small></div>:activeGoal?<div className="goal-empty"><span className="goal-illustration"><PiggyBank size={24} /></span><p>{String(activeGoal['name'] || 'Savings goal')} · {goalProgress}%</p><small>{money(activeGoalSaved/100)} of {money(activeGoalTarget/100)} saved · {savingsAccounts.length} savings spaces</small><div className="goal-progress"><span style={{width:`${goalProgress}%`}} /></div></div>:savingsAccounts.length?<div className="goal-empty"><span className="goal-illustration"><PiggyBank size={24} /></span><p>{money(savingsTotal/100)} in savings</p><small>{savingsAccounts.length} savings {savingsAccounts.length===1?'space':'spaces'} · Create a goal to track a target.</small></div>:<div className="goal-empty"><span className="goal-illustration"><PiggyBank size={24} /></span><p>Start your first savings space</p><small>Create a space or set a goal from Savings.</small></div>}<div className="goal-footer"><Link to="/app/savings">Open your savings <ArrowRight size={13} /></Link><span>ACCOUNT OVERVIEW</span></div></article></section>

          <footer className="dashboard-footer"><span>Account activity is for use within Veltro. External payments and bank transfers are unavailable.</span><span><ShieldCheck size={13} /> Your account tools in one place.</span></footer>
        </div>
      </main>
      <DepositDialog open={isDepositOpen} onOpenChange={setIsDepositOpen} />
      <MobileAppNavigation />
    </div>
  )
}
