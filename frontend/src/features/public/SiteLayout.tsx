import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Banking', to: '/banking' },
  { label: 'Loans', to: '/loans' },
  { label: 'Savings', to: '/savings' },
  { label: 'Features', to: '/features' },
  { label: 'FAQ', to: '/faq' },
]

export function SiteLayout() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 14)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  useEffect(() => setIsMenuOpen(false), [location.pathname])

  return (
    <div className="public-site">
      <header className={`site-header${isScrolled ? ' is-scrolled' : ''}`}>
        <div className="site-header-inner">
          <Link className="site-brand" to="/" aria-label="Veltro home">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>veltro<span className="wordmark-period">.</span></span>
          </Link>
          <nav id="public-navigation" className={`site-nav${isMenuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
            {navigation.map(({ label, to }) => (
              <NavLink key={label} to={to} end={to === '/'} className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}>
                {label}
              </NavLink>
            ))}
            <div className="mobile-nav-actions"><Link className="mobile-login" to="/login">Log in</Link><Link className="button button-primary mobile-open-account" to="/register">Open an account <ArrowUpRight size={15} /></Link></div>
          </nav>
          <div className="site-header-actions"><Link className="header-login" to="/login">Log in</Link><Link className="button button-primary header-cta" to="/register">Open an account <ArrowUpRight size={15} /></Link></div>
          <button className="mobile-menu-toggle" type="button" onClick={() => setIsMenuOpen((open) => !open)} aria-label={isMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMenuOpen} aria-controls="public-navigation">{isMenuOpen ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </header>

      <div className="public-page"><Outlet /></div>
      <SiteFooter />
    </div>
  )
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-block"><Link className="site-brand footer-brand" to="/"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span>veltro<span className="wordmark-period">.</span></span></Link><p>Your money. Your goals. Your control.</p><span className="footer-sim-label"><span /> SIMULATED FINANCIAL PLATFORM</span></div>
        <div className="footer-link-column"><h3>Company</h3><Link to="/about">About Veltro</Link><Link to="/features">Our platform</Link><Link to="/faq">Frequently asked questions</Link></div>
        <div className="footer-link-column"><h3>Products</h3><Link to="/banking">Wallet and payments</Link><Link to="/loans">Loans</Link><Link to="/savings">Savings and fixed deposits</Link></div>
        <div className="footer-link-column"><h3>Information</h3><Link to="/privacy">Privacy overview</Link><Link to="/terms">Platform terms</Link><Link to="/faq">Simulated platform FAQ</Link></div>
      </div>
      <div className="footer-disclaimer"><span>Veltro is a simulated financial technology platform. It does not provide real banking services, external fund transfers, payment processing, or actual loan disbursements.</span><span>© {new Date().getFullYear()} Veltro</span></div>
    </footer>
  )
}
