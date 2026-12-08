import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

export const notFound = () => {
  throw new ApiError(404, 'NOT_FOUND', 'Endpoint not found');
};

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  let status = 500, code = 'SERVER_ERROR', message = 'Something went wrong';

  if (err instanceof ApiError) ({ status, code, message } = err);
  else if (err instanceof ZodError) {
    status = 422; code = 'VALIDATION_ERROR';
    message = err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
  } else if (err.code === 11000) {
    status = 409; code = 'DUPLICATE'; message = 'Record already exists';
  } else if (err.name === 'CastError' || err.type === 'entity.parse.failed') {
    status = 400; code = 'BAD_REQUEST'; message = 'Invalid request';
  } else console.error(err);

  res.status(status).json({ success: false, message, error: { code } });
};
