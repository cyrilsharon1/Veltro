import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export const requireRole = (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!roles.includes(req.role)) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have permission for this operation');
    }
    next();
  };