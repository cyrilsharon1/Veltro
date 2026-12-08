import type { Request, Response } from 'express';
import { SupportTicket } from '../models/SupportTicket';
import { ok } from '../utils/ApiResponse';

export const list = async (req: Request, res: Response) => ok(res, 'Support tickets',
  await SupportTicket.find({ user: req.userId }).sort({ createdAt: -1 }));
export const create = async (req: Request, res: Response) => ok(res, 'Support ticket created',
  await SupportTicket.create({ user: req.userId, ...req.body }), 201);