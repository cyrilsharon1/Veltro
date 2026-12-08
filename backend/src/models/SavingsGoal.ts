import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  targetAmount: { type: Number, required: true, min: 1 },
  savedAmount: { type: Number, default: 0, min: 0 },
  targetDate: Date,
  status: { type: String, enum: ['active','completed','cancelled'], default: 'active' },
  automaticRule: {
    enabled: { type: Boolean, default: false },
    amount: { type: Number, default: 0, min: 0 },
    frequency: { type: String, enum: ['daily','weekly','monthly'], default: 'monthly' },
    lastRunAt: Date,
  },
}, { timestamps: true });
export const SavingsGoal = model('SavingsGoal', schema);