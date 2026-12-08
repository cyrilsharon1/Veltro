import mongoose from 'mongoose';
import { FixedDeposit } from '../models/FixedDeposit';
import { calculateFixedDepositMaturity } from '../utils/calculateInterest';
import { toKobo } from '../utils/money';
import { generateReference } from '../utils/generateReference';
import { postEntries } from './ledgerService';
import { ApiError } from '../utils/ApiError';

export const createFixedDeposit = async (userId: string, naira: number, annualRatePercent: number, termDays: number) => {
  const principal = toKobo(naira);
  if (principal < 1 || annualRatePercent < 0 || termDays < 1) {
    throw new ApiError(400, 'INVALID_FIXED_DEPOSIT', 'Invalid fixed deposit parameters');
  }
  const calculation = calculateFixedDepositMaturity(principal, annualRatePercent, termDays);
  const reference = generateReference('FD');
  await mongoose.connection.transaction(async (session) => {
    await postEntries({ user: userId }, { system: 'FEES' }, principal, reference, session);
    await FixedDeposit.create([{ user: userId, principal, annualRatePercent,
      termDays, maturityDate: new Date(Date.now() + termDays * 86_400_000),
      maturityAmount: calculation.maturityKobo, reference }], { session });
  });
  return FixedDeposit.findOne({ reference });
};

export const matureFixedDeposits = async () => {
  const due = await FixedDeposit.find({ status: 'active', maturityDate: { $lte: new Date() } });
  let count = 0;
  for (const deposit of due) {
    await mongoose.connection.transaction(async (session) => {
      await postEntries({ system: 'FEES' }, { user: String(deposit.user) },
        deposit.maturityAmount, deposit.reference, session);
      deposit.status = 'matured';
      await deposit.save({ session });
    });
    count++;
  }
  return count;
};
