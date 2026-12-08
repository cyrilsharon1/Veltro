import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';
import { amount } from '../validators/transactionValidator';
import * as c from '../controllers/lendingController';

const r = Router();
r.use(requireAuth);
r.get('/offers', c.offers);
r.post('/offers', validate(z.object({ amount, annualRatePercent: z.number().min(0).max(100), termDays: z.number().int().min(1).max(3650) })), c.create);
r.post('/offers/:id/accept', c.accept);
r.get('/agreements', c.agreements);
export default r;