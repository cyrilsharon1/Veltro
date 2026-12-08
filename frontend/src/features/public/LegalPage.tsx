import { Link } from 'react-router-dom'

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const privacy = kind === 'privacy'
  return <main className="topic-hero"><div className="topic-hero-inner"><div><span className="section-eyebrow"><i /> VELTRO PLATFORM INFORMATION</span><h1>{privacy ? 'Privacy overview' : 'Platform terms'}</h1><p>{privacy ? 'A plain-language overview of information used by Veltro.' : 'Important information about Veltro’s financial features.'}</p></div></div><div className="public-content" style={{ paddingTop: 30, paddingBottom: 80, maxWidth: 900 }}><section className="legal-copy">
    <h2>{privacy ? 'Profile information' : 'Platform status'}</h2>
    {privacy
      ? <p>Account setup collects your date of birth, National Identification Number (NIN) and profile photo. The NIN is encrypted by the API before it is stored and is not returned in full. The profile photo is stored with your account. Use test information while developing; do not submit sensitive identity documents to an unreviewed development deployment.</p>
      : <p>Veltro is a financial technology project, not a licensed bank or financial institution. Account balances and financial actions operate within the Veltro environment.</p>}
    <p>When you register or sign in, the details you submit are sent to the configured API. The API stores account and activity data in its database. Passwords and transaction PINs are hashed by the backend; authentication tokens are kept in session storage and cleared when you sign out or the browser session ends.</p>
    <h2>{privacy ? 'Financial features and data' : 'Financial features and estimates'}</h2>
    <p>Wallet balances, internal transfers, bills, savings and borrowing features operate only within Veltro. External bank transfers, real payment processing and loan disbursement are not available. Calculator outputs are illustrative estimates, not offers, financial advice or guaranteed returns.</p>
    <h2>{privacy ? 'Questions and updates' : 'Responsible use'}</h2>
    <p>This project page is informational and is not a complete legal policy. Do not enter card details or external bank credentials. Platform features may change as the project develops.</p>
    <p><Link to="/faq">Read the platform FAQs</Link> or <Link to="/register">create an account</Link>.</p>
  </section></div></main>
}
