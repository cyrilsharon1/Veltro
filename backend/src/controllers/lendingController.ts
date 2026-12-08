import type { Request, Response } from 'express';
import { LendingOffer } from '../models/LendingOffer';
import { LendingAgreement } from '../models/LendingAgreement';
import { createOffer, acceptOffer } from '../services/lendingService';
import { ok } from '../utils/ApiResponse';

export const offers = async (_req: Request, res: Response) => {
  ok(res, 'Open lending offers', await LendingOffer.find({ status: 'open' }).sort({ createdAt: -1 }));
};
export const create = async (req: Request, res: Response) => {
  ok(res, 'Lending offer created', await createOffer(req.userId, req.body), 201);
};
export const accept = async (req: Request, res: Response) => {
  ok(res, 'Lending offer accepted', await acceptOffer(String(req.params.id), req.userId), 201);
};
export const agreements = async (req: Request, res: Response) => {
  ok(res, 'Lending agreements', await LendingAgreement.find({
    $or: [{ lender: req.userId }, { borrower: req.userId }],
  }).sort({ createdAt: -1 }));
};