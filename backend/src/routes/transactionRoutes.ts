import { Router } from 'express';
import * as c from '../controllers/transactionController';
import { requireAuth } from '../middleware/authMiddleware';

const r = Router();
r.use(requireAuth);
r.get('/', c.list);
r.get('/:id', c.getOne);
r.get('/:id/receipt', c.getOne);
export default r;
