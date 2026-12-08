import { FixedDeposit } from '../models/FixedDeposit';
import { Savings } from '../models/Savings';
import { InterestRecord } from '../models/InterestRecord';
import { generateReference } from '../utils/generateReference';

export const processFixedDeposits = async () => {
  const due = await FixedDeposit.find({ status: 'active', maturityDate: { $lte: new Date() } });
  for (const deposit of due) {
    deposit.status = 'matured';
    await deposit.save();
  }
  return due.length;
};