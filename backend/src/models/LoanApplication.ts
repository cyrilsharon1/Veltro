import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  product: { type: Schema.Types.ObjectId, ref: 'LoanProduct', required: true },
  amount: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['pending','approved','rejected','cancelled'], default: 'pending' },
  reason: String,
  reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  reviewNote: String,
}, { timestamps: true });
export const LoanApplication = model('LoanApplication', schema);