export const calculateSimpleInterest = (principalKobo: number, annualRatePercent: number, days: number) =>
  Math.floor((principalKobo * annualRatePercent * days) / (365 * 100));

export const calculateFixedDepositMaturity = (
  principalKobo: number,
  annualRatePercent: number,
  days: number
) => {
  const interest = calculateSimpleInterest(principalKobo, annualRatePercent, days);
  return { principalKobo, interestKobo: interest, maturityKobo: principalKobo + interest };
};