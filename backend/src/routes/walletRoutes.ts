import { Router } from 'express';
import { getWallet } from '../controllers/walletController';
import { requireAuth } from '../middleware/authMiddleware';

const r = Router();
r.get('/', requireAuth, getWallet);
export default r;
