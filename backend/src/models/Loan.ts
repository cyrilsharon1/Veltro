import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  application: { type: Schema.Types.ObjectId, ref: 'LoanApplication', required: true, unique: true },
  principal: { type: Number, required: true, min: 1 },
  interest: { type: Number, required: true, min: 0 },
  totalRepayable: { type: Number, required: true, min: 1 },
  amountPaid: { type: Number, default: 0, min: 0 },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['active','paid','overdue','defaulted'], default: 'active' },
  reference: { type: String, required: true, unique: true },
}, { timestamps: true });
export const Loan = model('Loan', schema);