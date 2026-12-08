import { Router } from 'express';
import * as c from '../controllers/transferController';
import { requireAuth } from '../middleware/authMiddleware';
import { validate, requireIdempotencyKey } from '../middleware/validateMiddleware';
import { transferSchema } from '../validators/transferValidator';

const r = Router();
r.use(requireAuth);
r.get('/verify/:accountNumber', c.verifyRecipient);
r.post('/internal', requireIdempotencyKey, validate(transferSchema), c.transfer);
r.get('/interbank', c.interbank);
export default r;
