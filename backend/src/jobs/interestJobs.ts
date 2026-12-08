export const startInterestJobs = () => {
  const interval = setInterval(() => {
    // Savings and fixed-deposit interest are calculated explicitly and maturity is handled by fixedDepositJobs.
  }, 24 * 60 * 60 * 1000);
  return interval;
};