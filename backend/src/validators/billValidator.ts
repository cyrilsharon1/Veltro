import { z } from 'zod';
import { pin } from './authValidator';
import { amount } from './transactionValidator';

export const billPaymentSchema = z.object({
  category: z.enum(['airtime','data','electricity','cable','internet','betting']),
  billerCode: z.string().trim().min(2).max(30),
  customerReference: z.string().trim().min(2).max(100),
  amount,
  pin,
});