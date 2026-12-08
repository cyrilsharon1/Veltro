import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/roleMiddleware';
import { validate } from '../middleware/validateMiddleware';
import * as c from '../controllers/adminController';

const r = Router();
r.use(requireAuth, requireRole('admin','finance'));
r.get('/dashboard', c.dashboard);
r.get('/users', c.users);
r.patch('/users/:id/status', validate(z.object({ status: z.enum(['active','suspended']) })), c.setUserStatus);
r.get('/loan-applications', c.applications);
r.patch('/loan-applications/:id/decision', validate(z.object({ status: z.enum(['approved','rejected']), note: z.string().optional() })), c.decideLoan);
r.post('/loan-products', validate(z.object({ name: z.string().min(2), minimumAmount: z.number().positive(),
  maximumAmount: z.number().positive(), annualRatePercent: z.number().min(0), termDays: z.number().int().positive() })), c.createProduct);
r.get('/reports', c.reports);
r.get('/audit-logs', c.auditLogs);
r.get('/support-tickets', c.supportTickets);
r.patch('/support-tickets/:id', validate(z.object({
  status: z.enum(['open','pending','resolved','closed']).optional(),
  response: z.string().trim().min(1).max(3000).optional(),
}).refine((value) => Object.keys(value).length > 0)), c.updateSupportTicket);
export default r;
