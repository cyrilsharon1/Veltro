import { Router } from 'express';
import * as c from '../controllers/userController';
import { requireAuth } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';
import { profileSchema } from '../validators/authValidator';

const r = Router();
r.get('/users/me', requireAuth, c.getMe);
r.patch('/users/me', requireAuth, validate(profileSchema), c.updateMe);
r.get('/accounts/me', requireAuth, c.getAccount);
export default r;
