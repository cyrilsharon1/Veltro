import type { Request, Response } from 'express';
import { demoWithdrawal } from '../services/withdrawalService';
import { receipt } from '../services/receiptService';
import { ok } from '../utils/ApiResponse';

export const withdraw = async (req: Request, res: Response) => {
  const tx = await demoWithdrawal(req.userId, req.body.amount, req.body.pin, req.get('Idempotency-Key')!);
  ok(res, 'Demo withdrawal successful', receipt(tx), 201);
};
