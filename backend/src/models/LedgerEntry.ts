import { Schema, model } from 'mongoose';

const schema = new Schema({
  reference: { type: String, required: true, index: true },
  accountCode: { type: String, required: true, index: true },
  direction: { type: String, enum: ['debit', 'credit'], required: true },
  amount: { type: Number, required: true, min: 1 },
}, { timestamps: true });

export const LedgerEntry = model('LedgerEntry', schema);
