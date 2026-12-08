import { Schema, model } from 'mongoose';
const schema = new Schema({
  name: { type: String, required: true },
  minimumAmount: { type: Number, required: true, min: 1 },
  maximumAmount: { type: Number, required: true, min: 1 },
  annualRatePercent: { type: Number, required: true, min: 0 },
  termDays: { type: Number, required: true, min: 1 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
export const LoanProduct = model('LoanProduct', schema);