import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';
import * as c from '../controllers/beneficiaryController';
const r = Router();
r.use(requireAuth);
r.get('/', c.list);
r.post('/', validate(z.object({ name: z.string().trim().min(2).max(80), accountNumber: z.string().trim().min(6).max(30),
  bankName: z.string().optional(), nickname: z.string().optional() })), c.create);
r.delete('/:id', c.remove);
export default r;