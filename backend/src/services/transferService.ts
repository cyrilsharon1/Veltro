import { Account } from '../models/Account';
import { User } from '../models/User';
import { Transaction } from '../models/Transaction';
import { LIMITS } from '../config/env';
import { execute } from './transactionService';
import { postEntries } from './ledgerService';
import { getActiveAccount } from './accountService';
import { verifySecret } from './authService';
import { notify } from './notificationService';
import { toKobo, toNaira } from '../utils/money';
import { ApiError } from '../utils/ApiError';

export const findRecipient = async (accountNumber: string) => {
  const account = await Account.findOne({ accountNumber, status: 'active' });
  const user = account && (await User.findById(account.user));
  if (!account || !user) throw new ApiError(404, 'RECIPIENT_NOT_FOUND', 'Recipient not found');
  return { userId: user.id as string, name: user.fullName, accountNumber };
};

export const internalTransfer = async (
  userId: string,
  input: { accountNumber: string; amount: number; pin: string; narration?: string },
  key: string
) => {
  await verifySecret(userId, 'pin', input.pin);
  const recipient = await findRecipient(input.accountNumber);
  if (recipient.userId === userId) {
    throw new ApiError(400, 'SELF_TRANSFER', 'You cannot transfer to yourself');
  }
  const own = await getActiveAccount(userId);
  const me = await User.findById(userId);
  const sender = { name: me!.fullName, accountNumber: own.accountNumber };
  const to = { name: recipient.name, accountNumber: recipient.accountNumber };

  const amount = toKobo(input.amount);
  const fee = toKobo(LIMITS.transferFee);
  const description = input.narration || 'Veltro transfer';

  return execute({
    userId, key, prefix: 'TRF', type: 'transfer_sent', category: 'transfer',
    direction: 'out', amount, fee, description, sender, recipient: to,
  }, async (session, reference) => {
    await getActiveAccount(userId, session);
    await getActiveAccount(recipient.userId, session);

    const moved = await postEntries(
      { user: userId }, { user: recipient.userId }, amount, reference, session);
    let after = moved.fromBalance;
    if (fee > 0) {
      after = (await postEntries({ user: userId }, { system: 'FEES' }, fee, reference, session)).fromBalance;
    }

    await Transaction.create([{
      reference, user: recipient.userId, type: 'transfer_received', category: 'transfer',
      direction: 'in', amount, total: amount, description, sender, recipient: to,
      balanceBefore: moved.toBalance - amount, balanceAfter: moved.toBalance,
    }], { session });
    await notify(userId, 'Transfer sent', `₦${toNaira(amount)} to ${to.name}`, session);
    await notify(recipient.userId, 'Money received', `₦${toNaira(amount)} from ${sender.name}`, session);

    return { before: moved.fromBalance + amount, after };
  });
};
