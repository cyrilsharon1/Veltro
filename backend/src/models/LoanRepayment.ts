import { Schema, model } from 'mongoose';
const schema = new Schema({
  loan: { type: Schema.Types.ObjectId, ref: 'Loan', required: true, index: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 1 },
  reference: { type: String, required: true, unique: true },
}, { timestamps: true });
export const LoanRepayment = model('LoanRepayment', schema);