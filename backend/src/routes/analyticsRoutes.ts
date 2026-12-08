import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import * as c from '../controllers/analyticsController';
const r = Router();
r.use(requireAuth);
r.get('/', c.analytics);
r.get('/budget', c.analytics);
export default r;