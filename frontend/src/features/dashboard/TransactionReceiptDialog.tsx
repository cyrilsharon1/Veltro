import { Download, Printer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/ui/dialog'
import type { TransactionReceipt } from '../../services/authApi'

type Party = string | { name?: string; accountNumber?: string } | null | undefined

const money = (value: number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', minimumFractionDigits: 2,
}).format(value)

function ReceiptRow({ label, value }: { label: string; value?: string | number }) {
  if (value === undefined || value === '') return null
  return <div className="receipt-row"><span>{label}</span><strong>{String(value)}</strong></div>
}

function partyLabel(party: Party) {
  if (typeof party === 'string') return party || undefined
  if (!party) return undefined
  const value = [party.name, party.accountNumber].filter(Boolean).join(' · ')
  return value || undefined
}

const pdfText = (value: unknown) => String(value ?? '')
  .normalize('NFKD')
  .replace(/[\r\n\t]+/g, ' ')
  .replace(/[^\x20-\x7e]/g, '')
  .replace(/\\/g, '\\\\')
  .replace(/\(/g, '\\(')
  .replace(/\)/g, '\\)')

function downloadReceiptPdf(receipt: TransactionReceipt) {
  const date = new Date(receipt.date)
  const dateText = Number.isNaN(date.getTime()) ? receipt.date : date.toLocaleString('en-NG')
  const formatAmount = (value: number) => `NGN ${new Intl.NumberFormat('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`
  const rows: Array<[string, string]> = [
    ['Reference', receipt.reference], ['Date', dateText], ['Type', receipt.type || 'Transaction'],
    ['Category', receipt.category || 'Account activity'], ['Sender', partyLabel(receipt.sender) || ''],
    ['Recipient', partyLabel(receipt.recipient) || ''], ['Fee', formatAmount(receipt.fee)],
    ['Total', formatAmount(receipt.total)], ['Balance before', formatAmount(receipt.balanceBefore)],
    ['Balance after', formatAmount(receipt.balanceAfter)],
  ]
  const commands = [
    '0.035 0.15 0.15 rg 0 730 595 112 re f',
    '1 1 1 rg BT /F2 26 Tf 48 790 Td (veltro.) Tj ET',
    '0.74 0.94 0.88 rg BT /F1 10 Tf 48 765 Td (TRANSACTION RECEIPT) Tj ET',
    '0.08 0.16 0.16 rg',
    `BT /F2 20 Tf 48 690 Td (${pdfText(formatAmount(receipt.amount))}) Tj ET`,
    `BT /F1 11 Tf 48 666 Td (${pdfText(receipt.description || receipt.category || 'Veltro transaction')}) Tj ET`,
    `BT /F2 10 Tf 48 638 Td (Status: ${pdfText(receipt.status)}) Tj ET`,
    '0.78 0.84 0.82 RG 0.7 w 48 620 m 547 620 l S',
    ...rows.filter(([, value]) => value !== '').map(([label, value], index) => {
      const y = 594 - index * 31
      const clipped = value.length > 48 ? `${value.slice(0, 45)}...` : value
      return `0.33 0.42 0.41 rg BT /F1 10 Tf 48 ${y} Td (${pdfText(label)}) Tj ET\n0.08 0.16 0.16 rg BT /F2 10 Tf 230 ${y} Td (${pdfText(clipped)}) Tj ET`
    }),
    '0.78 0.84 0.82 RG 0.7 w 48 240 m 547 240 l S',
    '0.36 0.45 0.43 rg BT /F1 9 Tf 48 216 Td (Veltro account transaction record) Tj ET',
    '0.36 0.45 0.43 rg BT /F1 9 Tf 48 200 Td (Keep this receipt for your records.) Tj ET',
  ]
  const stream = commands.join('\n')
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj',
    `6 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream\nendobj`,
  ]
  let pdf = '%PDF-1.4\n'
  const offsets = [0]
  objects.forEach((object) => { offsets.push(pdf.length); pdf += `${object}\n` })
  const xrefOffset = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  offsets.slice(1).forEach((offset) => { pdf += `${String(offset).padStart(10, '0')} 00000 n \n` })
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`

  const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `Veltro-Receipt-${receipt.reference.replace(/[^a-zA-Z0-9-]/g, '-')}.pdf`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function TransactionReceiptDialog({
  open,
  onOpenChange,
  receipt,
  loading = false,
  error,
  onRetry,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  receipt: TransactionReceipt | null
  loading?: boolean
  error?: string | null
  onRetry?: () => void
}) {
  const [downloaded, setDownloaded] = useState(false)
  useEffect(() => { setDownloaded(false) }, [receipt?.id])
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="receipt-dialog">
      <div className="receipt-brand"><span>veltro.</span><span>ACCOUNT RECEIPT</span></div>
      <DialogTitle>Transaction receipt</DialogTitle>
      <DialogDescription>Receipt details returned by your Veltro account.</DialogDescription>
      {loading ? <div className="workspace-empty" role="status">Loading receipt…</div> : receipt ? <>
        <div className={`receipt-status ${receipt.status.toLowerCase()}`}>{receipt.status}</div>
        <div className="receipt-amount">{money(receipt.amount)}</div>
        <div className="receipt-description">{receipt.description || receipt.category || 'Veltro transaction'}</div>
        <div className="receipt-details">
          <ReceiptRow label="Reference" value={receipt.reference} />
          <ReceiptRow label="Date" value={new Date(receipt.date).toLocaleString('en-NG')} />
          <ReceiptRow label="Type" value={receipt.type} />
          <ReceiptRow label="Category" value={receipt.category} />
          <ReceiptRow label="Sender" value={partyLabel(receipt.sender)} />
          <ReceiptRow label="Recipient" value={partyLabel(receipt.recipient)} />
          <ReceiptRow label="Fee" value={money(receipt.fee)} />
          <ReceiptRow label="Total" value={money(receipt.total)} />
          <ReceiptRow label="Balance before" value={money(receipt.balanceBefore)} />
          <ReceiptRow label="Balance after" value={money(receipt.balanceAfter)} />
        </div>
        <div className="receipt-actions">
          <button className="receipt-download-button" type="button" onClick={() => { downloadReceiptPdf(receipt); setDownloaded(true) }}><Download size={16} /> Download PDF</button>
          <button className="receipt-print-button" type="button" onClick={() => window.print()}><Printer size={16} /> Print</button>
        </div>
        {downloaded && <p className="receipt-download-status" role="status">Receipt PDF downloaded.</p>}
        <p className="receipt-note">Veltro transaction record. This receipt reflects activity recorded within your Veltro account.</p>
      </> : error ? <div className="receipt-error-state" role="alert"><p>{error}</p>{onRetry && <button className="receipt-download-button" type="button" onClick={onRetry}>Try again</button>}</div> : <div className="workspace-empty">Receipt details are unavailable.</div>}
    </DialogContent>
  </Dialog>
}
