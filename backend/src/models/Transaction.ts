import { Schema, model } from 'mongoose';

const party = { name: String, accountNumber: String };

const schema = new Schema({
  reference: { type: String, required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  category: { type: String, required: true },
  direction: { type: String, enum: ['in', 'out'], required: true },
  amount: { type: Number, required: true },
  fee: { type: Number, default: 0 },
  total: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'successful', 'failed', 'reversed', 'cancelled'], default: 'successful' },
  description: String,
  sender: party,
  recipient: party,
  balanceBefore: Number,
  balanceAfter: Number,
  idempotencyKey: String,
  fingerprint: String,
}, { timestamps: true });

schema.index({ reference: 1, user: 1 }, { unique: true });
schema.index(
  { user: 1, idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } }
);

export const Transaction = model('Transaction', schema);
