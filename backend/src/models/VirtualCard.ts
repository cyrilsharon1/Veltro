import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  brand: { type: String, enum: ['visa', 'mastercard'], default: 'visa' },
  cardNumber: { type: String, required: true, unique: true },
  maskedPan: { type: String, required: true },
  expiryMonth: { type: Number, required: true },
  expiryYear: { type: Number, required: true },
  cvvHash: { type: String, required: true, select: false },
  status: { type: String, enum: ['active','frozen','cancelled'], default: 'active' },
  spendingLimit: { type: Number, default: 0, min: 0 },
}, { timestamps: true });
export const VirtualCard = model('VirtualCard', schema);
