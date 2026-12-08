import { Schema, model } from 'mongoose';

const schema = new Schema({
  code: { type: String, required: true, unique: true },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export const LedgerAccount = model('LedgerAccount', schema);
