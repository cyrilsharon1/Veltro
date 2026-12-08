import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';
import { ApiError } from '../utils/ApiError';

export const validate = (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
  req.body = schema.parse(req.body ?? {});
  next();
};

export const requireIdempotencyKey = (req: Request, _res: Response, next: NextFunction) => {
  const key = req.get('Idempotency-Key');
  if (!key || key.length < 8 || key.length > 100) {
    throw new ApiError(400, 'IDEMPOTENCY_KEY_REQUIRED', 'Send an Idempotency-Key header (8-100 characters)');
  }
  next();
};
