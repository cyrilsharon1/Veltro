import { toNaira } from '../utils/money';

export const receipt = (t: any) => ({
  brand: 'Veltro',
  id: t.id,
  reference: t.reference,
  type: t.type,
  category: t.category,
  direction: t.direction,
  amount: toNaira(t.amount),
  fee: toNaira(t.fee),
  total: toNaira(t.total),
  status: t.status,
  description: t.description,
  sender: t.sender,
  recipient: t.recipient,
  balanceBefore: toNaira(t.balanceBefore),
  balanceAfter: toNaira(t.balanceAfter),
  date: t.createdAt,
});
