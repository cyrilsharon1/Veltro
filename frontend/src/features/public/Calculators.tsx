import { useState } from 'react'
import { Calculator, CircleHelp, MoveUpRight, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'

const formatNaira = (value: number) => new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
}).format(Number.isFinite(value) ? value : 0)

export function LoanCalculator() {
  const [amount, setAmount] = useState(250_000)
  const [months, setMonths] = useState(6)
  const [annualRate, setAnnualRate] = useState(18)
  const interest = amount * (annualRate / 100) * (months / 12)
  const total = amount + interest

  return (
    <div className="calculator-card loan-calculator" id="loan-calculator">
      <div className="calculator-heading"><span className="calculator-icon"><Calculator size={19} /></span><div><span className="micro-label">ILLUSTRATIVE TOOL</span><h3>Plan a repayment</h3></div><span className="calculator-status">NOT AN OFFER</span></div>
      <div className="calculator-fields">
        <label className="calculator-field"><span>Loan amount</span><span className="amount-entry"><span>₦</span><input type="number" min="10000" max="10000000" step="5000" value={amount} onChange={(event) => setAmount(Math.max(0, Number(event.target.value)))} inputMode="numeric" /></span></label>
        <label className="calculator-field"><span>Duration</span><span className="select-wrap"><select value={months} onChange={(event) => setMonths(Number(event.target.value))}><option value={3}>3 months</option><option value={6}>6 months</option><option value={9}>9 months</option><option value={12}>12 months</option></select></span></label>
        <label className="calculator-field"><span>Illustrative annual rate</span><span className="amount-entry rate-entry"><input type="number" min="0" max="60" step="0.5" value={annualRate} onChange={(event) => setAnnualRate(Math.min(60, Math.max(0, Number(event.target.value))))} inputMode="decimal" /><span>% p.a.</span></span></label>
      </div>
      <div className="calculation-results"><div className="result-primary"><span>Estimated monthly repayment</span><strong>{formatNaira(total / months)}</strong></div><div><span>Principal</span><strong>{formatNaira(amount)}</strong></div><div><span>Illustrative interest</span><strong>{formatNaira(interest)}</strong></div><div><span>Total repayment</span><strong>{formatNaira(total)}</strong></div><div><span>Duration</span><strong>{months} months</strong></div></div>
      <p className="formula-note"><CircleHelp size={14} /> Simple interest formula: principal × annual rate × time in years. Payments are shown as equal monthly estimates.</p>
      <p className="calculator-disclaimer">Illustrative calculations only. Actual terms depend on the configured Veltro loan product and simulated approval process. No loan is offered or disbursed by this calculator.</p>
      <Link className="button button-primary calculator-cta" to="/loans">Explore loan opportunities <MoveUpRight size={15} /></Link>
    </div>
  )
}

export function SavingsCalculator() {
  const [startingAmount, setStartingAmount] = useState(50_000)
  const [monthlyContribution, setMonthlyContribution] = useState(10_000)
  const [months, setMonths] = useState(12)
  const [annualRate, setAnnualRate] = useState(5)
  const monthlyRate = annualRate / 100 / 12
  const growth = Math.pow(1 + monthlyRate, months)
  const projected = monthlyRate === 0
    ? startingAmount + monthlyContribution * months
    : startingAmount * growth + monthlyContribution * ((growth - 1) / monthlyRate)
  const contributions = startingAmount + monthlyContribution * months

  return (
    <div className="calculator-card savings-calculator" id="savings-calculator">
      <div className="calculator-heading"><span className="calculator-icon savings-icon"><TrendingUp size={19} /></span><div><span className="micro-label">ILLUSTRATIVE TOOL</span><h3>Give a goal a timeline</h3></div><span className="calculator-status">ESTIMATE ONLY</span></div>
      <div className="calculator-fields savings-fields">
        <label className="calculator-field"><span>Starting amount</span><span className="amount-entry"><span>₦</span><input type="number" min="0" max="10000000" step="5000" value={startingAmount} onChange={(event) => setStartingAmount(Math.max(0, Number(event.target.value)))} inputMode="numeric" /></span></label>
        <label className="calculator-field"><span>Monthly contribution</span><span className="amount-entry"><span>₦</span><input type="number" min="0" max="1000000" step="1000" value={monthlyContribution} onChange={(event) => setMonthlyContribution(Math.max(0, Number(event.target.value)))} inputMode="numeric" /></span></label>
        <label className="calculator-field"><span>Duration</span><span className="select-wrap"><select value={months} onChange={(event) => setMonths(Number(event.target.value))}><option value={3}>3 months</option><option value={6}>6 months</option><option value={12}>12 months</option><option value={18}>18 months</option><option value={24}>24 months</option><option value={36}>36 months</option></select></span></label>
        <label className="calculator-field"><span>Illustrative annual rate</span><span className="amount-entry rate-entry"><input type="number" min="0" max="60" step="0.5" value={annualRate} onChange={(event) => setAnnualRate(Math.min(60, Math.max(0, Number(event.target.value))))} inputMode="decimal" /><span>% p.a.</span></span></label>
      </div>
      <div className="savings-projection"><span className="projection-orbit" aria-hidden="true" /><div><span>Estimated future value</span><strong>{formatNaira(projected)}</strong></div><div className="projection-detail"><span>Total contributions</span><strong>{formatNaira(contributions)}</strong></div></div>
      <p className="formula-note"><CircleHelp size={14} /> Monthly compounding estimate with contributions added at each month’s end.</p>
      <p className="calculator-disclaimer">Simulated projection only. Rates and returns are not guaranteed and do not represent a real financial product.</p>
    </div>
  )
}
