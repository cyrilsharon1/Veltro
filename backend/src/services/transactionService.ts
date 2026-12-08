import mongoose, { type ClientSession } from 'mongoose';
import { Transaction } from '../models/Transaction';
import { generateReference } from '../utils/generateReference';
import { ApiError } from '../utils/ApiError';

type Party = { name: string; accountNumber: string };

interface Operation {
  userId: string; key: string; prefix: string; type: string; category: string;
  direction: 'in' | 'out'; amount: number; fee?: number; description: string;
  sender?: Party; recipient?: Party;
}

// runs a money operation once only, and all or nothing
export const execute = async (
  op: Operation,
  move: (session: ClientSession, reference: string) => Promise<{ before: number; after: number }>
) => {
  const fingerprint = `${op.type}:${op.amount}:${op.recipient?.accountNumber ?? ''}`;

  const findEarlier = async () => {
    const earlier = await Transaction.findOne({ user: op.userId, idempotencyKey: op.key });
    if (earlier && earlier.fingerprint !== fingerprint) {
      throw new ApiError(409, 'IDEMPOTENCY_KEY_REUSED', 'This key was used for a different request');
    }
    return earlier;
  };

  const earlier = await findEarlier();
  if (earlier) return earlier;

  const reference = generateReference(op.prefix);
  const fee = op.fee ?? 0;
  try {
    let id = '';
    await mongoose.connection.transaction(async (session) => {
      const [tx] = await Transaction.create([{
        reference, user: op.userId, type: op.type, category: op.category,
        direction: op.direction, amount: op.amount, fee, total: op.amount + fee,
        description: op.description, sender: op.sender, recipient: op.recipient,
        idempotencyKey: op.key, fingerprint,
      }], { session });
      const { before, after } = await move(session, reference);
      tx.balanceBefore = before;
      tx.balanceAfter = after;
      await tx.save({ session });
      id = tx.id;
    });
    return (await Transaction.findById(id))!;
  } catch (err) {
    const done = await findEarlier();
    if (done) return done;
    throw err;
  }
};
