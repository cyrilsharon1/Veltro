import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, ChevronRight, CircleCheck, LockKeyhole, Sparkles, WalletCards } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AboutSection, AppShowcaseSection, BankingSection, ClosingCta, FAQSection, HowItWorksSection, LoanSection, SavingsSection, SecuritySection } from './MarketingSections'

function HeroPhone() {
  return (
    <div className="hero-artwork" aria-label="Illustrative Veltro application preview">
      <div className="hero-art-grid" aria-hidden="true" />
      <div className="hero-orbit hero-orbit-one" aria-hidden="true" /><div className="hero-orbit hero-orbit-two" aria-hidden="true" />
      <div className="hero-float-card hero-float-wallet"><span className="float-card-icon"><WalletCards size={16} /></span><span><small>ACCOUNT BALANCE</small><strong>Connect to view</strong></span><span className="float-card-blur" /></div>
      <div className="hero-device">
        <div className="device-frame">
          <div className="device-notch" />
          <div className="device-status"><span>9:41</span><span>●●● ◖</span></div>
          <div className="device-appbar"><span className="device-brand"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>veltro</span><span className="device-avatar">V</span></div>
          <div className="device-greeting">Your financial space</div>
          <div className="device-balance-card"><span>WALLET BALANCE</span><strong>Sign in to view</strong><small>Balance comes from your account</small><div className="device-card-shine" /></div>
          <div className="device-quick-actions"><span><i><ArrowRight size={13} /></i>Transfer</span><span><i><WalletCards size={13} /></i>Wallet</span><span><i><Sparkles size={13} /></i>Savings</span></div>
          <div className="device-activity-head"><strong>Recent activity</strong><span>VIEW ALL</span></div>
          <div className="device-empty"><span className="device-empty-icon"><CircleCheck size={15} /></span><strong>Your activity appears here</strong><small>Sign in to view account activity</small></div>
          <div className="device-tabbar"><i /><i /><i /><i /></div>
        </div>
      </div>
      <div className="hero-float-card hero-float-savings"><span className="savings-float-icon"><Sparkles size={16} /></span><span><small>SAVINGS GOALS</small><strong>Start with a plan</strong><i className="savings-float-line" /></span><span className="float-savings-spark">✦</span></div>
      <div className="hero-float-card hero-float-privacy"><LockKeyhole size={15} /><span>YOUR ACCOUNT, YOUR CONTROLS</span></div>
      <div className="hero-visual-caption"><i /> APP PREVIEW <span>BUILT AROUND YOUR GOALS</span></div>
    </div>
  )
}

export function HomePage() {
  const reducedMotion = useReducedMotion()
  return (
    <>
      <section className="home-hero">
        <div className="home-hero-inner">
          <motion.div className="hero-copy" initial={reducedMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .55, ease: 'easeOut' }}>
            <div className="hero-intro-label"><span className="hero-intro-dot" /> INTRODUCING VELTRO</div>
            <h1>Your money deserves<br />a <em>better experience.</em></h1>
            <p>Meet Veltro, a smarter way to manage your finances. Explore everyday banking tools, flexible borrowing opportunities, goal-based savings and financial controls in one beautifully connected platform.</p>
            <div className="hero-cta-row"><Link className="button button-primary hero-primary-cta" to="/register">Open your account <ArrowUpRight size={17} /></Link><a className="hero-secondary-cta" href="#banking">Explore Veltro <span><ChevronRight size={15} /></span></a></div>
            <div className="hero-trust-note"><span><CircleCheck size={15} /> Built around your everyday finances</span><i /> <span>One clear view of your money</span></div>
          </motion.div>
          <motion.div className="hero-art-wrap" initial={reducedMotion ? false : { opacity: 0, scale: .975 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reducedMotion ? 0 : .7, delay: .08, ease: 'easeOut' }}><HeroPhone /></motion.div>
        </div>
        <div className="hero-bottom-rule"><span>01 / VELTRO PLATFORM</span><span>SCROLL TO EXPLORE <i /></span></div>
      </section>

      <div className="public-content">
        <div className="intro-strip"><span>ONE THOUGHTFUL FINANCIAL SPACE</span><span><i /> WALLET <i /> SAVINGS <i /> BORROWING <i /> INSIGHTS</span></div>
        <AboutSection />
        <BankingSection />
        <LoanSection />
        <SavingsSection />
        <AppShowcaseSection />
        <HowItWorksSection />
        <SecuritySection />
        <FAQSection compact />
        <ClosingCta />
      </div>
    </>
  )
}
