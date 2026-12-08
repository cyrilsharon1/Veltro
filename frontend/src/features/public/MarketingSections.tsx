import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  ChartNoAxesCombined,
  Check,
  CircleHelp,
  CreditCard,
  FileClock,
  Fingerprint,
  Goal,
  LockKeyhole,
  PiggyBank,
  ReceiptText,
  ShieldCheck,
  WalletCards,
} from 'lucide-react'
import type { PropsWithChildren, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LoanCalculator, SavingsCalculator } from './Calculators'

function Reveal({ children, className, id }: PropsWithChildren<{ className?: string; id?: string }>) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.section
      className={className}
      id={id}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduceMotion ? 0 : 0.48, ease: 'easeOut' }}
    >
      {children}
    </motion.section>
  )
}

function SectionHeading({ eyebrow, title, description, align = 'left' }: {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
}) {
  return <div className={`section-heading${align === 'center' ? ' is-centered' : ''}`}><span className="section-eyebrow"><i />{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</div>
}

const bankingFeatures = [
  { icon: WalletCards, title: 'Veltro Wallet', text: 'See your account balance, account details and wallet activity in one view.', to: '/banking', detail: 'ACCOUNT OVERVIEW' },
  { icon: ArrowLeftRight, title: 'Internal transfers', text: 'Explore transfers between registered Veltro users within the platform.', to: '/banking', detail: 'VELTRO USERS' },
  { icon: ReceiptText, title: 'Bill payments', text: 'Preview simulated airtime, data, electricity and subscription payment flows.', to: '/banking', detail: 'SIMULATED PAYMENTS' },
  { icon: CreditCard, title: 'Virtual cards', text: 'Review virtual card controls, masked details and freeze settings.', to: '/features', detail: 'CARD CONTROLS' },
  { icon: FileClock, title: 'Transaction history', text: 'Find activity, references, receipts and transaction statuses.', to: '/features', detail: 'ACTIVITY & RECEIPTS' },
  { icon: ChartNoAxesCombined, title: 'Financial insights', text: 'Understand spending patterns, savings progress and account activity.', to: '/features', detail: 'CLEARER PICTURE' },
]

export function AboutSection({ id = 'about' }: { id?: string }) {
  const pillars = [
    { icon: Fingerprint, n: '01', title: 'Simplicity', text: 'Manage financial activities through a clear, intuitive interface.' },
    { icon: ShieldCheck, n: '02', title: 'Control', text: 'Review balances, monitor account activity and keep goals in view.' },
    { icon: Goal, n: '03', title: 'Opportunity', text: 'Explore borrowing, savings and planning tools in one place.' },
  ]
  return (
    <Reveal id={id} className="about-section page-section">
      <div className="about-intro"><div><SectionHeading eyebrow="A BETTER WAY TO MANAGE MONEY" title="More than a wallet. A clearer view of what’s next." description="Veltro brings everyday money management, savings tools, borrowing options and financial insights into one thoughtfully connected experience." /></div><div className="about-side-note"><span className="side-note-mark">V.</span><p>A considered financial experience built around clarity, choice and control.</p><Link to="/about">Get to know Veltro <ArrowUpRight size={15} /></Link></div></div>
      <div className="pillar-grid">{pillars.map(({ icon: Icon, n, title, text }) => <article className="pillar-card" key={title}><div className="pillar-top"><span className="pillar-icon"><Icon size={20} /></span><span>{n}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div>
    </Reveal>
  )
}

export function BankingSection({ id = 'banking' }: { id?: string }) {
  return (
    <Reveal id={id} className="banking-section page-section">
      <SectionHeading eyebrow="ONE CONNECTED EXPERIENCE" title="Everything you need, in one financial experience." description="Explore the tools available across your Veltro account, from everyday payments to long-term financial goals." />
      <div className="feature-grid">{bankingFeatures.map(({ icon: Icon, title, text, to, detail }, index) => <article className="feature-card" key={title}><div className="feature-top"><span className="feature-icon"><Icon size={19} /></span><span className="feature-index">0{index + 1}</span></div><span className="feature-detail">{detail}</span><h3>{title}</h3><p>{text}</p><Link className="feature-link" to={to}>Learn more <ArrowUpRight size={14} /></Link><span className="feature-glow" /></article>)}</div>
      <div className="external-transfer-note"><span className="note-icon"><CircleHelp size={17} /></span><p><strong>Transfers stay inside Veltro.</strong> Send money to other Veltro users from your account.</p><Link to="/faq">Read FAQs <ArrowRight size={14} /></Link></div>
    </Reveal>
  )
}

export function LoanSection({ id = 'loans' }: { id?: string }) {
  const products = [
    { label: '01 / PERSONAL', title: 'Personal borrowing', text: 'Explore borrowing options around an individual financial goal.' },
    { label: '02 / SHORT TERM', title: 'Short-term options', text: 'See how a shorter repayment window changes an illustrative monthly estimate.' },
    { label: '03 / FLEXIBLE', title: 'Repayment planning', text: 'Compare timelines and understand the estimated cost over different durations.' },
  ]
  return (
    <Reveal id={id} className="loan-section page-section">
      <div className="loan-backdrop" aria-hidden="true"><span /><span /><span /></div>
      <div className="loan-section-intro"><div><span className="section-eyebrow"><i /> BORROWING, MADE EASIER TO UNDERSTAND</span><h2>Big plans? Explore your borrowing opportunities.</h2><p>Review loan amounts, understand repayment periods and see how different borrowing options could affect a budget.</p><div className="loan-simulation-label"><ShieldCheck size={16} /><span>Applications reviewed by Veltro</span></div><Link className="button button-secondary" to="/loans">Explore loan opportunities <ArrowUpRight size={16} /></Link></div><div className="loan-feature-stamp"><div className="stamp-orbit" /><div className="stamp-center"><span>VELTRO</span><strong>LOAN<br />PLANNER</strong><small>PLAN AHEAD</small></div><span className="stamp-caption">THOUGHTFUL PLANS, CLEARER NUMBERS</span></div></div>
      <div className="loan-product-grid">{products.map((product) => <article className="loan-product-card" key={product.label}><span>{product.label}</span><h3>{product.title}</h3><p>{product.text}</p><Link to="/loans" aria-label={`Explore ${product.title}`}>Explore <ArrowUpRight size={14} /></Link></article>)}</div>
      <LoanCalculator />
    </Reveal>
  )
}

export function SavingsSection({ id = 'savings' }: { id?: string }) {
  const options = [
    { icon: Goal, title: 'Goal-based savings', text: 'Name a goal and follow its progress over time.' },
    { icon: PiggyBank, title: 'Personal savings', text: 'Explore a dedicated space for planned contributions.' },
    { icon: BellRing, title: 'Automated plans', text: 'Preview recurring contribution settings and reminders.' },
    { icon: FileClock, title: 'Fixed deposits', text: 'Review term, maturity and illustrative interest projections.' },
  ]
  return (
    <Reveal id={id} className="savings-section page-section">
      <div className="savings-intro"><div><SectionHeading eyebrow="MAKE ROOM FOR WHAT MATTERS" title="Give your goals a place to grow." description="Build savings spaces, track goals and plan fixed deposits, all from one account." /><div className="savings-statements"><span><Check size={15} /> Personal savings spaces</span><span><Check size={15} /> Goal progress and reminders</span><span><Check size={15} /> Fixed-deposit maturity views</span></div><Link className="button button-primary" to="/savings">Explore savings <ArrowUpRight size={15} /></Link></div><div className="savings-orb-art" aria-hidden="true"><div className="savings-orbit orbit-a" /><div className="savings-orbit orbit-b" /><div className="savings-art-center"><PiggyBank size={43} /><span>GROW AT YOUR PACE</span></div><span className="savings-art-spark spark-a">✦</span><span className="savings-art-spark spark-b">✧</span></div></div>
      <div className="savings-option-grid">{options.map(({ icon: Icon, title, text }) => <article className="savings-option" key={title}><span><Icon size={18} /></span><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={15} /></article>)}</div>
      <SavingsCalculator />
    </Reveal>
  )
}

type ScreenPreviewProps = { icon: ReactNode; number: string; title: string; description: string; screenTitle: string; screenDetail: string; variant: string }
function ScreenPreview({ icon, number, title, description, screenTitle, screenDetail, variant }: ScreenPreviewProps) {
  return <article className={`screen-preview ${variant}`}><div className="screen-preview-device"><div className="screen-preview-notch" /><div className="screen-preview-status"><span>9:41</span><span>●●●</span></div><div className="screen-preview-brand"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span>veltro</span></div><div className="screen-preview-content"><span>{screenTitle}</span><strong>{screenDetail}</strong><div className="screen-preview-lines"><i /><i /><i /></div><div className="screen-preview-blocks"><i /><i /><i /></div><small>Interface preview · no customer data</small></div><div className="screen-preview-nav"><i /><i /><i /><i /></div></div><div className="screen-preview-caption"><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div><span className="screen-preview-icon">{icon}</span></div></article>
}

export function AppShowcaseSection({ id = 'app-experience' }: { id?: string }) {
  const screens = [
    { icon: <WalletCards size={16} />, number: '01', title: 'Dashboard', description: 'A clear starting point for account activity.', screenTitle: 'Your account', screenDetail: 'Balance from wallet', variant: 'preview-dash' },
    { icon: <ReceiptText size={16} />, number: '02', title: 'Activity', description: 'References and status in a readable timeline.', screenTitle: 'Recent activity', screenDetail: 'Your activity appears here', variant: 'preview-activity' },
    { icon: <Goal size={16} />, number: '03', title: 'Savings goals', description: 'Keep goal details and contribution history together.', screenTitle: 'Savings spaces', screenDetail: 'Create your first goal', variant: 'preview-savings' },
    { icon: <CreditCard size={16} />, number: '04', title: 'Card controls', description: 'Manage your virtual card status and settings.', screenTitle: 'Virtual card', screenDetail: 'Card not created', variant: 'preview-cards' },
  ]
  return (
    <Reveal id={id} className="app-showcase-section page-section">
      <div className="app-showcase-heading"><SectionHeading eyebrow="INSIDE THE VELTRO APPLICATION" title="Your financial world, beautifully organised." description="A closer look at the Veltro interface. Screens use empty states and labels rather than invented customer activity." /><Link className="text-link" to="/register">Explore Veltro <ArrowUpRight size={15} /></Link></div>
      <div className="screens-track">{screens.map((screen) => <ScreenPreview key={screen.number} {...screen} />)}</div>
      <div className="screen-disclaimer"><span className="screen-disclaimer-dot" /> Interface preview. Account values and activity load from the backend after sign-in.</div>
    </Reveal>
  )
}

export function HowItWorksSection({ id = 'how-it-works' }: { id?: string }) {
  const steps = [
    { number: '01', title: 'Create an account', text: 'Register with your name, email, phone and password.' },
    { number: '02', title: 'Set up your profile', text: 'Complete the account setup steps available in Veltro.' },
    { number: '03', title: 'Explore your wallet', text: 'View account details and a backend-provided wallet balance.' },
    { number: '04', title: 'Plan what comes next', text: 'Explore savings, borrowing options and account tools.' },
  ]
  return <Reveal id={id} className="steps-section page-section"><SectionHeading eyebrow="A SIMPLE PLACE TO BEGIN" title="A clear path into Veltro." description="Follow the account setup, then explore tools at your own pace." align="center" /><div className="steps-grid">{steps.map((step) => <article className="step-card" key={step.number}><span className="step-number">{step.number}</span><span className="step-connector" /><h3>{step.title}</h3><p>{step.text}</p></article>)}</div></Reveal>
}

export function SecuritySection({ id = 'security' }: { id?: string }) {
  const controls = [
    { icon: LockKeyhole, title: 'Password-protected sign in', text: 'Sign in through the Veltro authentication API.' },
    { icon: Fingerprint, title: 'Transaction PIN', text: 'Set and verify a PIN for supported transaction flows.' },
    { icon: FileClock, title: 'Session controls', text: 'Review login sessions and revoke other devices.' },
    { icon: ShieldCheck, title: 'Receipts and references', text: 'Follow backend transaction status and receipt details.' },
  ]
  return <Reveal id={id} className="security-section page-section"><div className="security-copy"><SectionHeading eyebrow="ACCOUNT CONTROLS" title="Your account. Your controls." description="Veltro’s backend supports account authentication, transaction PINs, session history and transaction references." /><p className="security-disclaimer">These are application features, not claims of regulatory approval, certification or guaranteed protection.</p><Link className="text-link" to="/features">Explore platform features <ArrowUpRight size={15} /></Link></div><div className="security-control-grid">{controls.map(({ icon: Icon, title, text }) => <article className="security-control" key={title}><span><Icon size={18} /></span><div><h3>{title}</h3><p>{text}</p></div><Check size={14} className="security-check" /></article>)}</div></Reveal>
}

const faqs = [
  { q: 'What is Veltro?', a: 'Veltro is a simulated financial technology platform for exploring wallet, savings, borrowing and payment experiences. It is not a licensed bank or a real financial institution.' },
  { q: 'How do I create an account?', a: 'Use Open an account to register with your name, email, phone number and password. Account creation depends on the Veltro backend being configured and running.' },
  { q: 'Does Veltro have a mobile application?', a: 'Veltro is currently a responsive web application. The interface is designed to work on mobile browsers as well as desktop screens.' },
  { q: 'How do internal transfers work?', a: 'The backend supports simulated transfers between registered Veltro users. External interbank transfers are not currently available.' },
  { q: 'How do Veltro loans work?', a: 'Loan opportunities are simulated. Applications are subject to the platform’s administrator approval workflow; no real loan is disbursed.' },
  { q: 'Can I calculate a loan repayment?', a: 'Yes. The public calculator uses simple interest to show an estimate based on the amount, duration and illustrative annual rate you enter.' },
  { q: 'What are fixed deposits?', a: 'Fixed deposits are simulated savings products with a term and maturity date. Any return shown is an illustration from the Veltro environment, not a guaranteed real-world return.' },
  { q: 'Can I monitor my transactions?', a: 'The authenticated application can show transaction history, references, receipts and statuses returned by the Veltro backend.' },
  { q: 'Are financial transactions real?', a: 'No. Veltro is a simulated environment. Transactions are internal simulations and do not move real money or connect to payment networks.' },
  { q: 'Can I transfer money to external banks?', a: 'No. Interbank transfers are not available. Transfer flows are limited to registered Veltro users.' },
]

export function FAQSection({ id = 'faq', compact = false }: { id?: string; compact?: boolean }) {
  const items = compact ? faqs.slice(0, 5) : faqs
  return <Reveal id={id} className="faq-section page-section"><div className="faq-section-heading"><SectionHeading eyebrow="GOOD TO KNOW" title="A few things, made clear." description="Straight answers about how Veltro works." /><Link className="text-link" to="/faq">All questions <ArrowUpRight size={15} /></Link></div><div className="faq-list">{items.map(({ q, a }) => <details className="faq-item" key={q}><summary>{q}<span className="faq-plus" aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></Reveal>
}

export function ClosingCta() {
  return <Reveal className="closing-cta page-section"><div className="cta-glow" aria-hidden="true" /><span className="section-eyebrow"><i /> TAKE THE NEXT STEP</span><h2>Take control of your financial experience.</h2><p>Explore a smarter way to understand activity, manage money and plan for what matters to you.</p><div className="closing-actions"><Link className="button button-light" to="/register">Open a Veltro account <ArrowUpRight size={16} /></Link><Link className="button button-glass" to="/login">Sign in</Link></div></Reveal>
}
