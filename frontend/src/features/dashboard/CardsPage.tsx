import { useState, type FormEvent } from 'react'
import { ArrowLeft, CreditCard, LockKeyhole, Plus, ShieldCheck, Snowflake } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useCardsQuery, useCreateCardMutation, useUpdateCardMutation, type CardBrand } from '../../services/authApi'
import { MobileAppNavigation } from './MobileAppNavigation'

export function CardsPage() {
  const [brand, setBrand] = useState<CardBrand>('visa')
  const [spendingLimit, setSpendingLimit] = useState('')
  const { data: cards = [], isLoading, isError } = useCardsQuery()
  const [createCard, createState] = useCreateCardMutation()
  const [updateCard] = useUpdateCardMutation()

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const limit = spendingLimit === '' ? undefined : Number(spendingLimit)
    try {
      const card = await createCard({ brand, ...(limit !== undefined ? { spendingLimit: limit } : {}) }).unwrap()
      toast.success(`${brand === 'visa' ? 'Visa' : 'Mastercard'} virtual card created.`, { description: 'The card is simulated and display-only.' })
      setSpendingLimit('')
      void card
    } catch {
      toast.error('Could not create a card. Check your API connection and try again.')
    }
  }

  async function toggle(cardId: string, status: 'active' | 'frozen') {
    try {
      await updateCard({ id: cardId, status }).unwrap()
      toast.success(status === 'frozen' ? 'Card frozen.' : 'Card reactivated.')
    } catch { toast.error('Could not update this card.') }
  }

  async function setLimit(cardId: string, spendingLimit: number) {
    try {
      await updateCard({ id: cardId, spendingLimit }).unwrap()
      toast.success('Card spending limit updated.')
    } catch { toast.error('Could not update the card spending limit.') }
  }

  async function cancelCard(cardId: string) {
    try {
      await updateCard({ id: cardId, status: 'cancelled' }).unwrap()
      toast.success('Virtual card cancelled.')
    } catch { toast.error('Could not cancel this card.') }
  }

  return <main className="cards-page">
    <header className="cards-page-header"><Link to="/app" className="cards-back"><ArrowLeft size={16} /> Overview</Link><span className="cards-brand-label"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span> veltro.</span></header>
    <div className="cards-page-content">
      <div className="cards-page-intro"><span className="page-eyebrow">SIMULATED CARD MANAGEMENT</span><h1>Your cards, your controls.</h1><p>Create and manage simulated virtual cards. Card information is masked and cannot be used to make purchases.</p></div>
      <section className="card-create-panel"><div><span className="cards-section-icon"><CreditCard size={19} /></span><h2>Create a virtual card</h2><p>Choose the card artwork network and an optional simulated spending limit.</p></div>
        <form onSubmit={create} className="card-create-form">
          <fieldset className="card-brand-options"><legend>Choose a card brand</legend><label className={`card-brand-option${brand === 'visa' ? ' selected' : ''}`}><input type="radio" name="card-brand" value="visa" checked={brand === 'visa'} onChange={() => setBrand('visa')} /><span className="card-brand-word visa-word">VISA</span><span className="card-brand-check">{brand === 'visa' ? 'Selected' : 'Select'}</span></label><label className={`card-brand-option${brand === 'mastercard' ? ' selected' : ''}`}><input type="radio" name="card-brand" value="mastercard" checked={brand === 'mastercard'} onChange={() => setBrand('mastercard')} /><span className="mastercard-mark"><i /><i /></span><span className="mastercard-label">Mastercard</span><span className="card-brand-check">{brand === 'mastercard' ? 'Selected' : 'Select'}</span></label></fieldset>
          <label className="card-limit-field">Optional spending limit <span className="card-limit-input"><span>₦</span><input type="number" min="0" max="10000000" step="1000" inputMode="decimal" placeholder="No limit" value={spendingLimit} onChange={(event) => setSpendingLimit(event.target.value)} /></span></label>
          <button className="button button-primary" disabled={createState.isLoading} type="submit"><Plus size={16} />{createState.isLoading ? 'Creating…' : `Create ${brand === 'visa' ? 'Visa' : 'Mastercard'} card`}</button>
        </form>
      </section>
      <section className="cards-list-section"><div className="cards-list-heading"><div><span className="page-eyebrow">YOUR VELTRO CARDS</span><h2>Virtual cards</h2></div><span className="card-count">{cards.length} {cards.length === 1 ? 'CARD' : 'CARDS'}</span></div>
        {isLoading ? <div className="cards-empty">Loading cards…</div> : isError ? <div className="cards-empty">We couldn’t load your cards. Refresh the page to try again.</div> : cards.length === 0 ? <div className="cards-empty"><CreditCard size={24} /><strong>No virtual cards yet</strong><span>Choose a network above to create your first simulated card.</span></div> : <div className="virtual-card-grid">{cards.map((card) => <article className={`virtual-card${card.brand === 'mastercard' ? ' is-mastercard' : ''}${card.status === 'frozen' ? ' is-frozen' : ''}`} key={card.id}><div className="virtual-card-face"><div className="virtual-card-top"><span>veltro.</span><span className="virtual-card-chip"><i /><i /><i /><i /></span></div><span className="virtual-card-label">SIMULATED VIRTUAL</span><strong className="virtual-card-number">{card.maskedPan}</strong><div className="virtual-card-bottom"><span>VALID THRU<br /><strong>{String(card.expiryMonth).padStart(2, '0')}/{String(card.expiryYear).slice(-2)}</strong></span><span className={`virtual-card-network ${card.brand}`}>{card.brand === 'visa' ? 'VISA' : <span className="mastercard-mark"><i /><i /></span>}</span></div><span className="virtual-card-reflection" /></div><div className="virtual-card-details"><span className={`card-status${card.status === 'active' ? ' active' : ''}`}>{card.status}</span><span>Limit: {card.spendingLimit ? `₦${(card.spendingLimit / 100).toLocaleString('en-NG')}` : 'Not set'}</span></div>{card.status!=='cancelled'&&<form className="card-limit-update" onSubmit={event=>{event.preventDefault();const value=Number(new FormData(event.currentTarget).get('limit'));if(Number.isFinite(value)&&value>=0)void setLimit(card.id,value)}}><label>Spending limit (₦)<input name="limit" type="number" min="0" max="10000000" step="1" defaultValue={card.spendingLimit?card.spendingLimit/100:''} placeholder="0 = no limit" required/></label><button className="card-control-button" type="submit">Save limit</button></form>}<div className="card-control-row"><button className="card-control-button" type="button" disabled={card.status === 'cancelled'} onClick={() => void toggle(card.id, card.status === 'frozen' ? 'active' : 'frozen')}>{card.status === 'frozen' ? <ShieldCheck size={15} /> : <Snowflake size={15} />}{card.status === 'frozen' ? 'Unfreeze card' : 'Freeze card'}</button>{card.status!=='cancelled'&&<button className="card-control-button card-cancel-button" type="button" onClick={()=>void cancelCard(card.id)}>Cancel card</button>}</div></article>)}</div>}
      </section>
      <p className="cards-security-note"><LockKeyhole size={14} /> Full card numbers and CVVs are never shown or returned by the Veltro API. These cards do not connect to card networks or merchants.</p>
    </div>
    <MobileAppNavigation />
  </main>
}
