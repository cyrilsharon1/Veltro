import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';
import * as c from '../controllers/cardController';

const r = Router();
r.use(requireAuth);
r.get('/', c.list);
r.post('/', validate(z.object({ brand: z.enum(['visa','mastercard']).optional(), spendingLimit: z.number().min(0).optional() })), c.create);
r.patch('/:id', validate(z.object({
  status: z.enum(['active','frozen','cancelled']).optional(),
  spendingLimit: z.number().min(0).optional(),
})), c.update);
export default r;
