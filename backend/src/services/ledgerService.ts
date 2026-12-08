import type { ClientSession } from 'mongoose';
import { Wallet } from '../models/Wallet';
import { LedgerEntry } from '../models/LedgerEntry';
import { ApiError } from '../utils/ApiError';

type Party = { user: string } | { system: 'DEMO_CASH' | 'FEES' };
const codeOf = (p: Party) => ('user' in p ? `WALLET:${p.user}` : `SYSTEM:${p.system}`);

const changeWallet = async (userId: string, delta: number, session: ClientSession) => {
  const filter: Record<string, unknown> = { user: userId, isFrozen: false };
  if (delta < 0) filter.availableBalance = { $gte: -delta };

  const wallet = await Wallet.findOneAndUpdate(
    filter, { $inc: { availableBalance: delta } }, { returnDocument: 'after', session });
  if (wallet) return wallet.availableBalance;

  const current = await Wallet.findOne({ user: userId }).session(session);
  if (current?.isFrozen) throw new ApiError(403, 'WALLET_FROZEN', 'Wallet is frozen');
  throw new ApiError(400, 'INSUFFICIENT_BALANCE', 'Insufficient wallet balance');
};

// double entry: debit one side, credit the other
export const postEntries = async (
  from: Party, to: Party, amount: number, reference: string, session: ClientSession
) => {
  const fromBalance = 'user' in from ? await changeWallet(from.user, -amount, session) : 0;
  const toBalance = 'user' in to ? await changeWallet(to.user, amount, session) : 0;
  await LedgerEntry.create([
    { reference, accountCode: codeOf(from), direction: 'debit', amount },
    { reference, accountCode: codeOf(to), direction: 'credit', amount },
  ], { session, ordered: true });
  return { fromBalance, toBalance };
};

export const ledgerBalance = async (userId: string) => {
  const [row] = await LedgerEntry.aggregate([
    { $match: { accountCode: `WALLET:${userId}` } },
    { $group: { _id: null, total: { $sum: {
      $cond: [{ $eq: ['$direction', 'credit'] }, '$amount', { $multiply: ['$amount', -1] }],
    } } } },
  ]);
  return row?.total ?? 0;
};
