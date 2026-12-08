import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';
import * as c from '../controllers/supportController';
const r = Router();
r.use(requireAuth);
r.get('/tickets', c.list);
r.post('/tickets', validate(z.object({ subject: z.string().trim().min(3).max(100),
  message: z.string().trim().min(10).max(3000),
  category: z.enum(['account','transaction','loan','card','general']).optional() })), c.create);
export default r;