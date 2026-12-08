import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/authMiddleware';
import { validate, requireIdempotencyKey } from '../middleware/validateMiddleware';
import { amount } from '../validators/transactionValidator';
import * as c from '../controllers/loanController';

const r = Router();
r.use(requireAuth);
r.get('/products', c.products);
r.post('/applications', validate(z.object({ productId: z.string().length(24), amount })), c.apply);
r.get('/applications', c.applications);
r.get('/', c.loans);
r.post('/:id/repay', requireIdempotencyKey, validate(z.object({ amount })), c.repay);
export default r;