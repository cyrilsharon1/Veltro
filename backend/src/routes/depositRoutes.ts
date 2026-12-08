import { Router } from 'express';
import { deposit } from '../controllers/depositController';
import { requireAuth } from '../middleware/authMiddleware';
import { validate, requireIdempotencyKey } from '../middleware/validateMiddleware';
import { depositSchema } from '../validators/transactionValidator';

const r = Router();
r.post('/demo', requireAuth, requireIdempotencyKey, validate(depositSchema), deposit);
export default r;
