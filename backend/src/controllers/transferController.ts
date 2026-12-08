import type { Request, Response } from 'express';
import { findRecipient, internalTransfer } from '../services/transferService';
import { receipt } from '../services/receiptService';
import { LIMITS } from '../config/env';
import { ok } from '../utils/ApiResponse';

export const verifyRecipient = async (req: Request, res: Response) => {
  const { name, accountNumber } = await findRecipient(String(req.params.accountNumber));
  ok(res, 'Recipient found', { name, accountNumber, fee: LIMITS.transferFee });
};

export const transfer = async (req: Request, res: Response) => {
  const tx = await internalTransfer(req.userId, req.body, req.get('Idempotency-Key')!);
  ok(res, 'Transfer completed successfully', receipt(tx), 201);
};

export const interbank = (_req: Request, res: Response) => {
  ok(res, 'Interbank transfers are Coming Soon', { available: false });
};
