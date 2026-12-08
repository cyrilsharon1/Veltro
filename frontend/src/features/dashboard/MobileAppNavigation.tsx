import { useEffect, useState } from 'react'
import { Activity, ArrowRightLeft, Bell, BriefcaseBusiness, ChartNoAxesCombined, CreditCard, House, Landmark, LogOut, Menu, PiggyBank, ReceiptText, ShieldCheck, X, CircleHelp, WalletCards, UsersRound } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useLogoutMutation, useProfileQuery } from '../../services/authApi'
import { clearAuthSession } from '../auth/authSession'
import { useAppDispatch } from '../../app/hooks'
import { veltroApi } from '../../services/api'

const links = [
  { label: 'Overview', to: '/app', icon: House },
  { label: 'My wallet', to: '/app/wallet', icon: WalletCards },
  { label: 'Activity', to: '/app/activity', icon: Activity },
  { label: 'Transfers', to: '/app/transfers', icon: ArrowRightLeft },
  { label: 'Pay bills', to: '/app/bills', icon: ReceiptText },
  { label: 'Savings', to: '/app/savings', icon: PiggyBank },
  { label: 'Cards', to: '/app/cards', icon: CreditCard },
  { label: 'Loans', to: '/app/loans', icon: Landmark },
  { label: 'P2P lending', to: '/app/lending', icon: BriefcaseBusiness },
  { label: 'Beneficiaries', to: '/app/beneficiaries', icon: UsersRound },
  { label: 'Analytics', to: '/app/analytics', icon: ChartNoAxesCombined },
  { label: 'Notifications', to: '/app/notifications', icon: Bell },
  { label: 'Support', to: '/app/support', icon: CircleHelp },
  { label: 'Security & profile', to: '/app/settings', icon: ShieldCheck },
]

export function MobileAppNavigation() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { data: profile } = useProfileQuery()
  const [logout] = useLogoutMutation()
  const admin = profile?.role === 'admin' || profile?.role === 'finance'

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    document.body.classList.add('mobile-app-menu-open')
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.classList.remove('mobile-app-menu-open')
    }
  }, [open])

  async function signOut() {
    try { await logout().unwrap() } catch { /* Clear the local session even when the API is unavailable. */ }
    dispatch(veltroApi.util.resetApiState())
    clearAuthSession()
    setOpen(false)
    navigate('/', { replace: true })
  }

  return <>
    <nav className="mobile-app-bar" aria-label="Account navigation">
      <Link to="/app" className={location.pathname === '/app' ? 'active' : ''}><House size={19} /><span>Home</span></Link>
      <Link to="/app/wallet" className={location.pathname.startsWith('/app/wallet') ? 'active' : ''}><WalletCards size={19} /><span>Wallet</span></Link>
      <Link to="/app/activity" className={location.pathname.startsWith('/app/activity') ? 'active' : ''}><Activity size={19} /><span>Activity</span></Link>
      <button type="button" aria-expanded={open} aria-controls="mobile-app-drawer" onClick={() => setOpen((value) => !value)}><Menu size={19} /><span>More</span></button>
    </nav>
    {open && <div className="mobile-app-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false) }}>
      <section className="mobile-app-drawer" id="mobile-app-drawer" role="dialog" aria-modal="true" aria-label="All account sections">
        <div className="mobile-app-drawer-head"><div><span className="page-eyebrow">VELTRO ACCOUNT</span><h2>Where would you like to go?</h2></div><button className="mobile-app-close" type="button" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={20} /></button></div>
        <nav className="mobile-app-links" aria-label="All account sections">{links.map(({ label, to, icon: Icon }) => <Link key={to} to={to} className={location.pathname === to ? 'active' : ''} onClick={() => setOpen(false)}><Icon size={18} /><span>{label}</span></Link>)}{admin && <Link to="/admin" className={location.pathname.startsWith('/admin') ? 'active' : ''} onClick={() => setOpen(false)}><ShieldCheck size={18} /><span>Admin console</span></Link>}</nav>
        <button className="mobile-app-signout" type="button" onClick={() => void signOut()}><LogOut size={17} /> Sign out</button>
      </section>
    </div>}
  </>
}
