import type { Request, Response } from 'express';
import { FixedDeposit } from '../models/FixedDeposit';
import { createFixedDeposit } from '../services/fixedDepositService';
import { ok } from '../utils/ApiResponse';

export const list = async (req: Request, res: Response) => {
  ok(res, 'Fixed deposits', await FixedDeposit.find({ user: req.userId }).sort({ createdAt: -1 }));
};
export const create = async (req: Request, res: Response) => {
  const item = await createFixedDeposit(req.userId, req.body.amount, req.body.annualRatePercent, req.body.termDays);
  ok(res, 'Fixed deposit created', item, 201);
};