import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { validate, requireIdempotencyKey } from '../middleware/validateMiddleware';
import { billPaymentSchema } from '../validators/billValidator';
import * as c from '../controllers/billController';

const r = Router();
r.use(requireAuth);
r.post('/pay', requireIdempotencyKey, validate(billPaymentSchema), c.pay);
r.get('/', c.history);
export default r;