import type { Request, Response } from 'express';
import { Notification } from '../models/Notification';
import { ok } from '../utils/ApiResponse';

export const list = async (req: Request, res: Response) => ok(res, 'Notifications',
  await Notification.find({ user: req.userId }).sort({ createdAt: -1 }).limit(100));
export const markRead = async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = { user: req.userId };
  if (req.params.id) filter._id = String(req.params.id);
  await Notification.updateMany(filter, { read: true });
  ok(res, 'Notifications marked read');
};