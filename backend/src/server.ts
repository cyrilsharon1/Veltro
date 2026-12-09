import { env } from './config/env';
import { connectDatabase } from './config/database';
import app from './app';
import { startFixedDepositJobs } from './jobs/fixedDepositJobs';
import { startSavingsJobs } from './jobs/savingsJobs';
import { startLoanReminderJobs } from './jobs/loanReminderJobs';

connectDatabase()
  .then(() => app.listen(env.port, '0.0.0.0', () => {
    console.log(`Veltro API on port ${env.port}`);
    startFixedDepositJobs();
    startSavingsJobs();
    startLoanReminderJobs();
  }))
  .catch((err) => { console.error(err.message); process.exit(1); });
