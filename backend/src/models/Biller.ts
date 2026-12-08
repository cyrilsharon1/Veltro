import { Schema, model } from 'mongoose';
const schema = new Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ['airtime','data','electricity','cable','internet','betting'], required: true },
  code: { type: String, required: true, unique: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
export const Biller = model('Biller', schema);