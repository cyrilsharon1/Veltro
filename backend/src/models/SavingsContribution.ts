import { Schema, model } from 'mongoose';
const schema = new Schema({
  savings: { type: Schema.Types.ObjectId, ref: 'Savings', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true, min: 1 },
  type: { type: String, enum: ['deposit','withdrawal','automatic'], required: true },
  reference: { type: String, required: true, unique: true },
}, { timestamps: true });
export const SavingsContribution = model('SavingsContribution', schema);