import type { Request, Response } from 'express';
import { Beneficiary } from '../models/Beneficiary';
import { ok } from '../utils/ApiResponse';

export const list = async (req: Request, res: Response) => ok(res, 'Beneficiaries', await Beneficiary.find({ user: req.userId }).sort({ createdAt: -1 }));
export const create = async (req: Request, res: Response) => ok(res, 'Beneficiary created', await Beneficiary.create({ user: req.userId, ...req.body }), 201);
export const remove = async (req: Request, res: Response) => {
  await Beneficiary.deleteOne({ _id: req.params.id, user: req.userId });
  ok(res, 'Beneficiary removed');
};