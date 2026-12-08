import { Router } from 'express';
import { withdraw } from '../controllers/withdrawalController';
import { requireAuth } from '../middleware/authMiddleware';
import { validate, requireIdempotencyKey } from '../middleware/validateMiddleware';
import { withdrawalSchema } from '../validators/transactionValidator';

const r = Router();
r.post('/demo', requireAuth, requireIdempotencyKey, validate(withdrawalSchema), withdraw);
export default r;
