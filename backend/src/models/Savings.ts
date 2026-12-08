import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  balance: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['active','closed'], default: 'active' },
}, { timestamps: true });
export const Savings = model('Savings', schema);