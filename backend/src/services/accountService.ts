import type { ClientSession } from 'mongoose';
import { Account } from '../models/Account';
import { Wallet } from '../models/Wallet';
import { LedgerAccount } from '../models/LedgerAccount';
import { generateAccountNumber } from '../utils/generateAccountNumber';
import { ApiError } from '../utils/ApiError';

export const createUserAccounts = async (userId: string, session: ClientSession) => {
  await Account.create([{ user: userId, accountNumber: generateAccountNumber() }], { session });
  await Wallet.create([{ user: userId }], { session });
  await LedgerAccount.create([{ code: `WALLET:${userId}`, user: userId }], { session });
};

export const getActiveAccount = async (userId: string, session?: ClientSession) => {
  const account = await Account.findOne({ user: userId }).session(session ?? null);
  if (!account) throw new ApiError(404, 'ACCOUNT_NOT_FOUND', 'Account not found');
  if (account.status !== 'active') throw new ApiError(403, 'ACCOUNT_SUSPENDED', 'Account is suspended');
  return account;
};
