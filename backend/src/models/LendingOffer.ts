import { Schema, model } from 'mongoose';
const schema = new Schema({
  lender: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true, min: 1 },
  annualRatePercent: { type: Number, required: true, min: 0 },
  termDays: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['open','matched','cancelled'], default: 'open' },
}, { timestamps: true });
export const LendingOffer = model('LendingOffer', schema);