import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  principal: { type: Number, required: true, min: 1 },
  annualRatePercent: { type: Number, required: true, min: 0 },
  termDays: { type: Number, required: true, min: 1 },
  maturityDate: { type: Date, required: true },
  maturityAmount: { type: Number, required: true },
  status: { type: String, enum: ['active','matured','liquidated'], default: 'active' },
  reference: { type: String, required: true, unique: true },
}, { timestamps: true });
export const FixedDeposit = model('FixedDeposit', schema);