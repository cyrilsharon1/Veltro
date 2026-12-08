import { Deposit } from '../models/Deposit';
import { execute } from './transactionService';
import { postEntries } from './ledgerService';
import { getActiveAccount } from './accountService';
import { notify } from './notificationService';
import { toKobo, toNaira } from '../utils/money';

export const demoDeposit = (userId: string, naira: number, key: string) => {
  const amount = toKobo(naira);
  return execute({
    userId, key, prefix: 'DEP', type: 'demo_deposit', category: 'deposit',
    direction: 'in', amount, description: 'Demo deposit',
  }, async (session, reference) => {
    await getActiveAccount(userId, session);
    const { toBalance } = await postEntries(
      { system: 'DEMO_CASH' }, { user: userId }, amount, reference, session);
    await Deposit.create([{ user: userId, reference, amount }], { session });
    await notify(userId, 'Deposit received', `₦${toNaira(amount)} added to your wallet`, session);
    return { before: toBalance - amount, after: toBalance };
  });
};
