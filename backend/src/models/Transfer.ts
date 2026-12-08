import { Schema, model } from 'mongoose';
const schema = new Schema({
  reference: { type: String, required: true, unique: true },
  sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 1 },
  narration: String,
  status: { type: String, enum: ['successful','failed','reversed'], default: 'successful' },
}, { timestamps: true });
export const Transfer = model('Transfer', schema);