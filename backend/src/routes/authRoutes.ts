import { Router } from 'express';
import * as c from '../controllers/authController';
import * as v from '../validators/authValidator';
import { validate } from '../middleware/validateMiddleware';
import { requireAuth } from '../middleware/authMiddleware';
import { authLimiter } from '../middleware/rateLimitMiddleware';

const r = Router();
r.use(authLimiter);
r.post('/register', validate(v.registerSchema), c.register);
r.post('/login', validate(v.loginSchema), c.login);
r.post('/refresh', validate(v.refreshSchema), c.refresh);
r.post('/forgot-password', validate(v.forgotSchema), c.forgotPassword);
r.post('/reset-password', validate(v.resetSchema), c.resetPassword);

r.use(requireAuth);
r.post('/logout', c.logout);
r.get('/sessions', c.sessions);
r.delete('/sessions/:id', c.revokeSession);
r.post('/verify-email', validate(v.codeSchema), c.verifyEmail);
r.post('/verify-phone', validate(v.codeSchema), c.verifyPhone);
r.post('/change-password', validate(v.changePasswordSchema), c.changePassword);
r.post('/set-pin', validate(v.pinSchema), c.setPin);
r.post('/verify-pin', validate(v.pinSchema), c.verifyPin);
r.post('/change-pin', validate(v.changePinSchema), c.changePin);
export default r;
