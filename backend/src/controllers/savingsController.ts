import type { Request, Response } from 'express';
import { Savings } from '../models/Savings';
import { SavingsGoal } from '../models/SavingsGoal';
import { createSavings, contributeSavings, withdrawSavings, createGoal } from '../services/savingsService';
import { receipt } from '../services/receiptService';
import { ok } from '../utils/ApiResponse';

export const list = async (req: Request, res: Response) => {
  ok(res, 'Savings accounts', await Savings.find({ user: req.userId }).sort({ createdAt: -1 }));
};
export const create = async (req: Request, res: Response) => {
  ok(res, 'Savings account created', await createSavings(req.userId, req.body.name), 201);
};
export const contribute = async (req: Request, res: Response) => {
  const tx = await contributeSavings(req.userId, String(req.params.id), req.body.amount, req.get('Idempotency-Key')!);
  ok(res, 'Savings contribution successful', receipt(tx), 201);
};
export const withdraw = async (req: Request, res: Response) => {
  const tx = await withdrawSavings(req.userId, String(req.params.id), req.body.amount, req.get('Idempotency-Key')!);
  ok(res, 'Savings withdrawal successful', receipt(tx), 201);
};
export const goals = async (req: Request, res: Response) => {
  ok(res, 'Savings goals', await SavingsGoal.find({ user: req.userId }).sort({ createdAt: -1 }));
};
export const createGoalController = async (req: Request, res: Response) => {
  ok(res, 'Savings goal created', await createGoal(req.userId, req.body), 201);
};