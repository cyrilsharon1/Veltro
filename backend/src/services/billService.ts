import mongoose from 'mongoose';
import { BillPayment } from '../models/BillPayment';
import { Biller } from '../models/Biller';
import { execute } from './transactionService';
import { postEntries } from './ledgerService';
import { verifySecret } from './authService';
import { toKobo, toNaira } from '../utils/money';
import { ApiError } from '../utils/ApiError';
import { notify } from './notificationService';

export const payBill = async (userId: string, input: {
  category: string; billerCode: string; customerReference: string; amount: number; pin: string;
}, key: string) => {
  await verifySecret(userId, 'pin', input.pin);
  const biller = await Biller.findOne({
    code: input.billerCode,
    category: input.category,
    isActive: true,
  } as any);
  if (!biller) throw new ApiError(404, 'BILLER_NOT_FOUND', 'Biller not found or inactive');
  const amount = toKobo(input.amount);
  return execute({
    userId, key, prefix: 'BILL', type: 'bill_payment', category: input.category,
    direction: 'out', amount, description: `${biller.name} - ${input.customerReference}`,
  }, async (session, reference) => {
    const moved = await postEntries({ user: userId }, { system: 'FEES' }, amount, reference, session);
    await BillPayment.create([{ user: userId, billerCode: biller.code, category: input.category,
      customerReference: input.customerReference, amount, reference }], { session });
    await notify(userId, 'Payment successful', `₦${toNaira(amount)} paid to ${biller.name}`, session);
    return { before: moved.fromBalance + amount, after: moved.fromBalance };
  });
};