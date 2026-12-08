import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  accountNumber: { type: String, required: true },
  bankName: { type: String, default: 'Veltro' },
  nickname: String,
}, { timestamps: true });
schema.index({ user: 1, accountNumber: 1 }, { unique: true });
export const Beneficiary = model('Beneficiary', schema);