import { useState, type FormEvent } from 'react'
import { ArrowDownToLine, CircleHelp } from 'lucide-react'
import { toast } from 'sonner'
import { useAddFundsMutation } from '../../services/authApi'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/ui/dialog'

export function DepositDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [amount, setAmount] = useState('')
  const [addFunds, state] = useAddFundsMutation()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0 || value > 1_000_000) {
      toast.error('Enter an amount between ₦0.01 and ₦1,000,000.')
      return
    }
    try {
      const receipt = await addFunds({ amount: value, idempotencyKey: crypto.randomUUID() }).unwrap()
      toast.success(`₦${value.toLocaleString('en-NG', { minimumFractionDigits: 2 })} added to your simulated wallet.`, { description: `Reference: ${receipt.reference}` })
      setAmount('')
      onOpenChange(false)
    } catch (error) {
      const message = typeof error === 'object' && error !== null && 'data' in error && typeof error.data === 'object' && error.data !== null && 'message' in error.data && typeof error.data.message === 'string' ? error.data.message : 'Could not add funds. Check your API connection and try again.'
      toast.error(message)
    }
  }

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="bank-dialog">
      <span className="bank-dialog-icon"><ArrowDownToLine size={20} /></span>
      <DialogTitle>Add funds</DialogTitle>
      <DialogDescription>Enter an amount to credit your Veltro wallet in the simulated environment.</DialogDescription>
      <form className="bank-dialog-form" onSubmit={submit}>
        <label htmlFor="fund-amount">Amount in naira</label>
        <span className="bank-amount-input"><span>₦</span><input id="fund-amount" type="number" min="0.01" max="1000000" step="0.01" inputMode="decimal" placeholder="0.00" required value={amount} onChange={(event) => setAmount(event.target.value)} /></span>
        <p className="bank-dialog-note"><CircleHelp size={14} /> This records a simulated wallet credit; it does not initiate an external payment.</p>
        <button className="button button-primary bank-dialog-submit" type="submit" disabled={state.isLoading}>{state.isLoading ? 'Adding funds…' : 'Add to wallet'}</button>
      </form>
    </DialogContent>
  </Dialog>
}
