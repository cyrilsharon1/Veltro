import type { Request, Response } from 'express';
import { LoanProduct } from '../models/LoanProduct';
import { LoanApplication } from '../models/LoanApplication';
import { Loan } from '../models/Loan';
import { applyLoan, repayLoan } from '../services/loanService';
import { ok } from '../utils/ApiResponse';

export const products = async (_req: Request, res: Response) => {
  ok(res, 'Loan products', await LoanProduct.find({ isActive: true }));
};
export const apply = async (req: Request, res: Response) => {
  ok(res, 'Loan application submitted', await applyLoan(req.userId, req.body.productId, req.body.amount), 201);
};
export const applications = async (req: Request, res: Response) => {
  ok(res, 'Loan applications', await LoanApplication.find({ user: req.userId }).sort({ createdAt: -1 }));
};
export const loans = async (req: Request, res: Response) => {
  ok(res, 'Loans', await Loan.find({ user: req.userId }).sort({ createdAt: -1 }));
};
export const repay = async (req: Request, res: Response) => {
  ok(res, 'Loan repayment successful', await repayLoan(req.userId, String(req.params.id), req.body.amount, req.get('Idempotency-Key')!), 201);
};