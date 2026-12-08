import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sourceType: { type: String, enum: ['fixed_deposit','savings'], required: true },
  sourceId: { type: Schema.Types.ObjectId, required: true },
  amount: { type: Number, required: true, min: 1 },
  periodStart: Date,
  periodEnd: Date,
  reference: { type: String, required: true, unique: true },
}, { timestamps: true });
export const InterestRecord = model('InterestRecord', schema);