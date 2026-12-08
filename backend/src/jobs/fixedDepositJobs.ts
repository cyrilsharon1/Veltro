import { matureFixedDeposits } from '../services/fixedDepositService';

export const startFixedDepositJobs = () => {
  const interval = setInterval(() => { void matureFixedDeposits().catch(console.error); }, 60 * 60 * 1000);
  return interval;
};