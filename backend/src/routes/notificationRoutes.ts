import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import * as c from '../controllers/notificationController';
const r = Router();
r.use(requireAuth);
r.get('/', c.list);
r.patch('/read', c.markRead);
r.patch('/:id/read', c.markRead);
export default r;