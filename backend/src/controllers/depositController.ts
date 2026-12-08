import type { Request, Response } from 'express';
import { demoDeposit } from '../services/depositService';
import { receipt } from '../services/receiptService';
import { ok } from '../utils/ApiResponse';

export const deposit = async (req: Request, res: Response) => {
  const tx = await demoDeposit(req.userId, req.body.amount, req.get('Idempotency-Key')!);
  ok(res, 'Demo deposit successful', receipt(tx), 201);
};
