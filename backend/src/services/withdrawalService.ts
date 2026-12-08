import { Withdrawal } from '../models/Withdrawal';
import { execute } from './transactionService';
import { postEntries } from './ledgerService';
import { getActiveAccount } from './accountService';
import { verifySecret } from './authService';
import { notify } from './notificationService';
import { toKobo, toNaira } from '../utils/money';

export const demoWithdrawal = async (userId: string, naira: number, pin: string, key: string) => {
  await verifySecret(userId, 'pin', pin);
  const amount = toKobo(naira);
  return execute({
    userId, key, prefix: 'WDL', type: 'demo_withdrawal', category: 'withdrawal',
    direction: 'out', amount, description: 'Demo withdrawal',
  }, async (session, reference) => {
    await getActiveAccount(userId, session);
    const { fromBalance } = await postEntries(
      { user: userId }, { system: 'DEMO_CASH' }, amount, reference, session);
    await Withdrawal.create([{ user: userId, reference, amount }], { session });
    await notify(userId, 'Withdrawal made', `₦${toNaira(amount)} left your wallet`, session);
    return { before: fromBalance + amount, after: fromBalance };
  });
};
