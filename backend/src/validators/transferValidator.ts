import { z } from 'zod';
import { pin } from './authValidator';
import { amount } from './transactionValidator';

export const transferSchema = z.object({
  accountNumber: z.string().regex(/^VEL\d{10}$/),
  amount,
  pin,
  narration: z.string().trim().max(100).optional(),
});
