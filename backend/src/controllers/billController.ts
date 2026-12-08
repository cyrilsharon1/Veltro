import type { Request, Response } from 'express';
import { payBill } from '../services/billService';
import { BillPayment } from '../models/BillPayment';
import { receipt } from '../services/receiptService';
import { ok } from '../utils/ApiResponse';

export const pay = async (req: Request, res: Response) => {
  const tx = await payBill(req.userId, req.body, req.get('Idempotency-Key')!);
  ok(res, 'Bill payment successful', receipt(tx), 201);
};
export const history = async (req: Request, res: Response) => {
  const items = await BillPayment.find({ user: req.userId }).sort({ createdAt: -1 }).limit(100);
  ok(res, 'Bill payments', items);
};