import type { Request, Response } from 'express';
import { Wallet } from '../models/Wallet';
import { ledgerBalance } from '../services/ledgerService';
import { toNaira } from '../utils/money';
import { ok } from '../utils/ApiResponse';

export const getWallet = async (req: Request, res: Response) => {
  const w = (await Wallet.findOne({ user: req.userId }))!;
  const ledger = await ledgerBalance(req.userId);
  ok(res, 'Wallet', {
    availableBalance: toNaira(w.availableBalance),
    pendingBalance: toNaira(w.pendingBalance),
    isFrozen: w.isFrozen,
    reconciled: ledger === w.availableBalance,
  });
};
