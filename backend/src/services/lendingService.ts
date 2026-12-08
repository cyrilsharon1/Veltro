import mongoose from 'mongoose';
import { LendingOffer } from '../models/LendingOffer';
import { LendingAgreement } from '../models/LendingAgreement';
import { toKobo } from '../utils/money';
import { ApiError } from '../utils/ApiError';
import { postEntries } from './ledgerService';
import { generateReference } from '../utils/generateReference';

export const createOffer = (lenderId: string, input: {amount:number; annualRatePercent:number; termDays:number}) =>
  LendingOffer.create({ lender: lenderId, amount: toKobo(input.amount),
    annualRatePercent: input.annualRatePercent, termDays: input.termDays });

export const acceptOffer = async (offerId: string, borrowerId: string) => {
  const offer = await LendingOffer.findOne({ _id: offerId, status: 'open' });
  if (!offer) throw new ApiError(404, 'OFFER_NOT_AVAILABLE', 'Lending offer is not available');
  if (String(offer.lender) === borrowerId) throw new ApiError(400, 'SELF_LENDING', 'You cannot lend to yourself');
  const reference = generateReference('P2P');
  let agreement: any;
  await mongoose.connection.transaction(async (session) => {
    offer.status = 'matched';
    await offer.save({ session });
    [agreement] = await LendingAgreement.create([{
      offer: offer._id, lender: offer.lender, borrower: borrowerId, amount: offer.amount,
      dueDate: new Date(Date.now() + offer.termDays * 86_400_000), reference,
    }], { session });
    await postEntries({ user: String(offer.lender) }, { user: borrowerId }, offer.amount, reference, session);
  });
  return agreement;
};