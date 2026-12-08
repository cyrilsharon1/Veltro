import type { Request, Response } from 'express';
import { Transaction } from '../models/Transaction';
import { receipt } from '../services/receiptService';
import { ApiError } from '../utils/ApiError';
import { ok } from '../utils/ApiResponse';

export const list = async (req: Request, res: Response) => {
  const { type, category, status, search } = req.query;
  const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
  const filter: Record<string, unknown> = { user: req.userId };
  if (type) filter.type = String(type);
  if (category) filter.category = String(category);
  if (status) filter.status = String(status);
  if (search) {
    const text = new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ reference: text }, { description: text }];
  }
  const items = await Transaction.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20);
  ok(res, 'Transactions', { page, items: items.map(receipt) });
};

export const getOne = async (req: Request, res: Response) => {
  const tx = await Transaction.findOne({ _id: req.params.id, user: req.userId });
  if (!tx) throw new ApiError(404, 'NOT_FOUND', 'Transaction not found');
  ok(res, 'Transaction', receipt(tx));
};
