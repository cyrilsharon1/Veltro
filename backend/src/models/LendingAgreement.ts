import { Schema, model } from 'mongoose';
const schema = new Schema({
  offer: { type: Schema.Types.ObjectId, ref: 'LendingOffer', required: true },
  lender: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  borrower: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true, min: 1 },
  dueDate: { type: Date, required: true },
  amountPaid: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['active','paid','defaulted'], default: 'active' },
  reference: { type: String, required: true, unique: true },
}, { timestamps: true });
export const LendingAgreement = model('LendingAgreement', schema);