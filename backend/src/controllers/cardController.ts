import type { Request, Response } from 'express';
import { createHash, randomInt } from 'crypto';
import { VirtualCard } from '../models/VirtualCard';
import { ApiError } from '../utils/ApiError';
import { ok } from '../utils/ApiResponse';

const publicCard = (card: any) => ({
  id: card.id, brand: card.brand || 'visa', maskedPan: card.maskedPan,
  expiryMonth: card.expiryMonth, expiryYear: card.expiryYear,
  status: card.status, spendingLimit: card.spendingLimit,
});

export const list = async (req: Request, res: Response) => {
  ok(res, 'Virtual cards', (await VirtualCard.find({ user: req.userId })).map(publicCard));
};
export const create = async (req: Request, res: Response) => {
  const brand = req.body.brand === 'mastercard' ? 'mastercard' : 'visa';
  const prefix = brand === 'mastercard' ? '51' : '4';
  const digits = `${prefix}${String(randomInt(0, 1_000_000_000_000)).padStart(16 - prefix.length,'0')}`;
  const now = new Date();
  const card = await VirtualCard.create({
    user: req.userId, brand, cardNumber: digits, maskedPan: `**** **** **** ${digits.slice(-4)}`,
    expiryMonth: (now.getMonth() + 1), expiryYear: now.getFullYear() + 3,
    cvvHash: createHash('sha256').update(String(randomInt(100, 999))).digest('hex'),
    spendingLimit: req.body.spendingLimit ? Math.round(req.body.spendingLimit * 100) : 0,
  });
  ok(res, 'Virtual card created', publicCard(card), 201);
};
export const update = async (req: Request, res: Response) => {
  const card = await VirtualCard.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { ...(req.body.status && { status: req.body.status }),
      ...(req.body.spendingLimit !== undefined && { spendingLimit: Math.round(req.body.spendingLimit * 100) }) },
    { returnDocument: 'after' });
  if (!card) throw new ApiError(404, 'CARD_NOT_FOUND', 'Virtual card not found');
  ok(res, 'Virtual card updated', publicCard(card));
};
