import { Loan } from '../models/Loan';

export const startLoanReminderJobs = () => {
  const interval = setInterval(async () => {
    await Loan.updateMany({ status: 'active', dueDate: { $lt: new Date() } }, { status: 'overdue' });
  }, 24 * 60 * 60 * 1000);
  return interval;
};