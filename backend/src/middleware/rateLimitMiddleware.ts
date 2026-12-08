import rateLimit from 'express-rate-limit';

const make = (limit: number) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  message: { success: false, message: 'Too many requests', error: { code: 'RATE_LIMITED' } },
});

export const apiLimiter = make(300);
export const authLimiter = make(30);
