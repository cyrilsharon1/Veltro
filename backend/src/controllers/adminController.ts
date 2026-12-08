import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { Account } from '../models/Account';
import { Wallet } from '../models/Wallet';
import { Transaction } from '../models/Transaction';
import { LoanApplication } from '../models/LoanApplication';
import { LoanProduct } from '../models/LoanProduct';
import { AuditLog } from '../models/AuditLog';
import { SupportTicket } from '../models/SupportTicket';
import { approveLoan } from '../services/loanService';
import { ApiError } from '../utils/ApiError';
import { ok } from '../utils/ApiResponse';

export const dashboard = async (_req: Request, res: Response) => {
  const [users, accounts, wallets, transactions, applications, tickets] = await Promise.all([
    User.countDocuments(), Account.countDocuments(), Wallet.countDocuments(),
    Transaction.countDocuments(), LoanApplication.countDocuments({ status: 'pending' }),
    SupportTicket.countDocuments({ status: { $in: ['open','pending'] } }),
  ]);
  ok(res, 'Admin dashboard', { users, accounts, wallets, transactions, pendingApplications: applications, openTickets: tickets });
};
export const users = async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const users = await User.find().select('-password -pin -resetTokenHash').sort({ createdAt: -1 }).skip((page - 1) * 50).limit(50);
  const accounts = await Account.find({ user: { $in: users.map((user) => user._id) } }).select('user status');
  const statusByUser = new Map(accounts.map((account) => [String(account.user), account.status]));
  const items = users.map((user) => ({ ...user.toObject(), accountStatus: statusByUser.get(String(user._id)) || 'active' }));
  ok(res, 'Users', { page, items });
};
export const setUserStatus = async (req: Request, res: Response) => {
  const account = await Account.findOneAndUpdate({ user: String(req.params.id) }, { status: req.body.status }, { returnDocument: 'after' });
  if (!account) throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found');
  await Wallet.updateOne({ user: String(req.params.id) }, { isFrozen: req.body.status !== 'active' });
  await AuditLog.create({ actor: req.userId, action: 'ACCOUNT_STATUS_CHANGED', entityType: 'Account',
    entityId: account.id, ip: req.ip, metadata: { status: req.body.status } });
  ok(res, 'Account status updated', account);
};
export const applications = async (_req: Request, res: Response) => {
  ok(res, 'Loan applications', await LoanApplication.find().populate('user product').sort({ createdAt: -1 }).limit(200));
};
export const decideLoan = async (req: Request, res: Response) => {
  const result = await approveLoan(String(req.params.id), req.userId, req.body.status === 'approved', req.body.note);
  await AuditLog.create({ actor: req.userId, action: `LOAN_${req.body.status.toUpperCase()}`, entityType: 'LoanApplication',
    entityId: String(req.params.id), ip: req.ip, metadata: { note: req.body.note } });
  ok(res, 'Loan decision recorded', result);
};
export const createProduct = async (req: Request, res: Response) => {
  const product = await LoanProduct.create(req.body);
  await AuditLog.create({ actor: req.userId, action: 'LOAN_PRODUCT_CREATED', entityType: 'LoanProduct',
    entityId: product.id, ip: req.ip });
  ok(res, 'Loan product created', product, 201);
};
export const reports = async (_req: Request, res: Response) => {
  const [volume, users, loans] = await Promise.all([
    Transaction.aggregate([{ $match: { status: 'successful' } }, { $group: { _id: '$category', amount: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    User.countDocuments(),
    LoanApplication.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }]),
  ]);
  ok(res, 'Financial report', { volume, users, loans });
};
export const auditLogs = async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const items = await AuditLog.find().sort({ createdAt: -1 }).skip((page - 1) * 50).limit(50);
  ok(res, 'Audit logs', { page, items });
};

export const supportTickets = async (_req: Request, res: Response) => {
  const items = await SupportTicket.find().populate('user', 'fullName email').sort({ createdAt: -1 }).limit(200);
  ok(res, 'Support tickets', items);
};

export const updateSupportTicket = async (req: Request, res: Response) => {
  const ticket = await SupportTicket.findByIdAndUpdate(
    req.params.id,
    { ...(req.body.status && { status: req.body.status }), ...(req.body.response && { response: req.body.response }) },
    { returnDocument: 'after' },
  );
  if (!ticket) throw new ApiError(404, 'TICKET_NOT_FOUND', 'Support ticket not found');
  await AuditLog.create({ actor: req.userId, action: 'SUPPORT_TICKET_UPDATED', entityType: 'SupportTicket',
    entityId: ticket.id, ip: req.ip, metadata: { status: ticket.status } });
  ok(res, 'Support ticket updated', ticket);
};
