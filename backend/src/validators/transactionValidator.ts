import { z } from 'zod';
import { LIMITS } from '../config/env';
import { pin } from './authValidator';

export const amount = z.coerce.number().positive().max(LIMITS.maxTransaction)
  .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, 'Maximum of 2 decimal places');

export const depositSchema = z.object({ amount });
export const withdrawalSchema = z.object({ amount, pin });
