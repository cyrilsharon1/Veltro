import mongoose from 'mongoose';
import { Savings } from '../models/Savings';
import { SavingsContribution } from '../models/SavingsContribution';
import { SavingsGoal } from '../models/SavingsGoal';
import { execute } from './transactionService';
import { postEntries } from './ledgerService';
import { generateReference } from '../utils/generateReference';
import { toKobo } from '../utils/money';
import { ApiError } from '../utils/ApiError';

export const createSavings = (userId: string, name: string) =>
  Savings.create({ user: userId, name });

export const contributeSavings = async (userId: string, savingsId: string, naira: number, key: string) => {
  const amount = toKobo(naira);
  const savings = await Savings.findOne({ _id: savingsId, user: userId, status: 'active' });
  if (!savings) throw new ApiError(404, 'SAVINGS_NOT_FOUND', 'Active savings account not found');
  return execute({
    userId, key, prefix: 'SVG', type: 'savings_contribution', category: 'savings',
    direction: 'out', amount, description: 'Savings contribution',
  }, async (session, reference) => {
    const moved = await postEntries({ user: userId }, { system: 'FEES' }, amount, reference, session);
    await Savings.updateOne({ _id: savings._id }, { $inc: { balance: amount } }, { session });
    await SavingsContribution.create([{ savings: savings._id, user: userId, amount,
      type: 'deposit', reference }], { session });
    return { before: moved.fromBalance + amount, after: moved.fromBalance };
  });
};

export const withdrawSavings = async (userId: string, savingsId: string, naira: number, key: string) => {
  const amount = toKobo(naira);
  const savings = await Savings.findOne({ _id: savingsId, user: userId, status: 'active' });
  if (!savings || savings.balance < amount) throw new ApiError(400, 'INSUFFICIENT_SAVINGS', 'Insufficient savings balance');
  return execute({
    userId, key, prefix: 'SVW', type: 'savings_withdrawal', category: 'savings',
    direction: 'in', amount, description: 'Savings withdrawal',
  }, async (session, reference) => {
    await Savings.updateOne({ _id: savings._id }, { $inc: { balance: -amount } }, { session });
    await SavingsContribution.create([{ savings: savings._id, user: userId, amount,
      type: 'withdrawal', reference }], { session });
    const moved = await postEntries({ system: 'FEES' }, { user: userId }, amount, reference, session);
    return { before: moved.toBalance - amount, after: moved.toBalance };
  });
};

export const createGoal = (userId: string, input: {name:string; targetAmount:number; targetDate?:string; automaticRule?:{enabled:boolean;amount:number;frequency:string}}) =>
  SavingsGoal.create({ user: userId, name: input.name, targetAmount: toKobo(input.targetAmount),
    targetDate: input.targetDate ? new Date(input.targetDate) : undefined,
    automaticRule: input.automaticRule ? { enabled: input.automaticRule.enabled,
      amount: toKobo(input.automaticRule.amount),
      frequency: input.automaticRule.frequency as 'daily' | 'weekly' | 'monthly' } : undefined });