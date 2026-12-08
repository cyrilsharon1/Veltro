import type { Request, Response } from 'express';
import { getAnalytics } from '../services/analyticsService';
import { ok } from '../utils/ApiResponse';

export const analytics = async (req: Request, res: Response) => {
  ok(res, 'Analytics', await getAnalytics(req.userId));
};