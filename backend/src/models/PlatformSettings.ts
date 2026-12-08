import { Schema, model } from 'mongoose';
const schema = new Schema({
  key: { type: String, required: true, unique: true },
  value: Schema.Types.Mixed,
}, { timestamps: true });
export const PlatformSettings = model('PlatformSettings', schema);