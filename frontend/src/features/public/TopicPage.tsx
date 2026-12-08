import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AboutSection, AppShowcaseSection, BankingSection, ClosingCta, FAQSection, HowItWorksSection, LoanSection, SavingsSection, SecuritySection } from './MarketingSections'

export type PublicTopic = 'about' | 'banking' | 'loans' | 'savings' | 'features' | 'faq'

const topicContent: Record<PublicTopic, { eyebrow: string; title: string; copy: string }> = {
  about: { eyebrow: 'ABOUT VELTRO', title: 'A financial experience built around your next step.', copy: 'Veltro brings money management, savings planning, borrowing scenarios and account insights into one simulated platform.' },
  banking: { eyebrow: 'BANKING EXPERIENCE', title: 'Your everyday money, thoughtfully organised.', copy: 'Explore a wallet, internal transfers, simulated bill payments, card controls and transaction activity in one place.' },
  loans: { eyebrow: 'BORROWING OPPORTUNITIES', title: 'Understand the numbers before you plan.', copy: 'Explore illustrative loan scenarios and repayment timelines. Veltro does not offer real loans or disburse funds.' },
  savings: { eyebrow: 'SAVINGS AND FIXED DEPOSITS', title: 'Give your goals a place to grow.', copy: 'Explore goal-based saving, recurring plans and fixed-deposit maturity views with clearly labelled simulated projections.' },
  features: { eyebrow: 'VELTRO PLATFORM', title: 'Tools that make the whole picture clearer.', copy: 'A connected set of account controls, activity views, savings plans and financial insights, designed for mobile and desktop.' },
  faq: { eyebrow: 'FREQUENTLY ASKED QUESTIONS', title: 'A few things, made clear.', copy: 'Learn what Veltro offers, how the simulated platform works and what is available today.' },
}

export function TopicPage({ topic }: { topic: PublicTopic }) {
  const content = topicContent[topic]
  return (
    <>
      <section className="topic-hero"><div className="topic-hero-inner"><div><span className="section-eyebrow"><i /> {content.eyebrow}</span><h1>{content.title}</h1><p>{content.copy}</p><div className="topic-hero-actions"><Link className="button button-primary" to="/register">Open an account <ArrowUpRight size={16} /></Link><span>Simulated financial platform</span></div></div><div className="topic-index-art" aria-hidden="true"><span className="topic-orbit topic-orbit-a" /><span className="topic-orbit topic-orbit-b" /><span className="topic-index-mark">V</span><span className="topic-art-label">VELTRO<br />FINANCIAL SPACE</span></div></div></section>
      <div className="public-content topic-content">
        {topic === 'about' && <><AboutSection id="about-detail" /><HowItWorksSection /></>}
        {topic === 'banking' && <><BankingSection id="banking-detail" /><AppShowcaseSection /></>}
        {topic === 'loans' && <LoanSection id="loan-opportunities" />}
        {topic === 'savings' && <SavingsSection id="savings-products" />}
        {topic === 'features' && <><BankingSection id="platform-features" /><SecuritySection /><AppShowcaseSection /></>}
        {topic === 'faq' && <FAQSection id="all-questions" />}
        <ClosingCta />
      </div>
    </>
  )
}
