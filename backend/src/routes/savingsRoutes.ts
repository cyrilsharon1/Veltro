import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/authMiddleware';
import { validate, requireIdempotencyKey } from '../middleware/validateMiddleware';
import { amount } from '../validators/transactionValidator';
import * as c from '../controllers/savingsController';

const r = Router();
const nameSchema = z.object({ name: z.string().trim().min(2).max(50) });
const goalSchema = z.object({ name: z.string().trim().min(2).max(50),
  targetAmount: amount, targetDate: z.string().optional(),
  automaticRule: z.object({ enabled: z.boolean(), amount, frequency: z.enum(['daily','weekly','monthly']) }).optional() });
const transactionSchema = z.object({ amount });
r.use(requireAuth);
r.get('/', c.list);
r.post('/', validate(nameSchema), c.create);
r.post('/:id/contribute', requireIdempotencyKey, validate(transactionSchema), c.contribute);
r.post('/:id/withdraw', requireIdempotencyKey, validate(transactionSchema), c.withdraw);
r.get('/goals/list', c.goals);
r.post('/goals', validate(goalSchema), c.createGoalController);
export default r;