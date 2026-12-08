import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  billerCode: { type: String, required: true },
  category: { type: String, required: true },
  customerReference: { type: String, required: true },
  amount: { type: Number, required: true, min: 1 },
  reference: { type: String, required: true, unique: true },
  status: { type: String, enum: ['successful','failed','reversed'], default: 'successful' },
}, { timestamps: true });
export const BillPayment = model('BillPayment', schema);