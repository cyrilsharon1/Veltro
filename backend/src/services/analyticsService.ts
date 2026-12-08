import mongoose from 'mongoose';
import { Transaction } from '../models/Transaction';

export const getAnalytics = async (userId: string) => {
  const user = new mongoose.Types.ObjectId(userId);
  const totals = await Transaction.aggregate([
    { $match: { user, status: 'successful' } },
    { $group: { _id: '$direction', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);
  const categoriesByMonth = await Transaction.aggregate([
    { $match: { user, status: 'successful' } },
    { $group: { _id: {
      category: '$category',
      month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
    }, amount: { $sum: '$amount' } } },
    { $sort: { '_id.month': -1 } },
  ]);
  return { totals, categoriesByMonth };
};