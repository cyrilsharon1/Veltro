import mongoose from 'mongoose';
import { LoanProduct } from '../models/LoanProduct';
import { LoanApplication } from '../models/LoanApplication';
import { Loan } from '../models/Loan';
import { LoanRepayment } from '../models/LoanRepayment';
import { calculateSimpleInterest } from '../utils/calculateInterest';
import { toKobo } from '../utils/money';
import { execute } from './transactionService';
import { postEntries } from './ledgerService';
import { ApiError } from '../utils/ApiError';

export const applyLoan = async (userId: string, productId: string, naira: number) => {
  const product = await LoanProduct.findOne({ _id: productId, isActive: true });
  if (!product) throw new ApiError(404, 'LOAN_PRODUCT_NOT_FOUND', 'Loan product not found');
  const amount = toKobo(naira);
  if (amount < product.minimumAmount || amount > product.maximumAmount) {
    throw new ApiError(400, 'INVALID_LOAN_AMOUNT', 'Amount is outside the product limits');
  }
  return LoanApplication.create({ user: userId, product: product._id, amount });
};

export const approveLoan = async (applicationId: string, adminId: string, approve: boolean, note?: string) => {
  const application = await LoanApplication.findById(applicationId);
  if (!application) throw new ApiError(404, 'APPLICATION_NOT_FOUND', 'Loan application not found');
  if (application.status !== 'pending') throw new ApiError(409, 'APPLICATION_ALREADY_REVIEWED', 'Application was already reviewed');
  application.status = approve ? 'approved' : 'rejected';
  application.reviewedBy = adminId as any;
  application.reviewNote = note;
  await application.save();
  if (!approve) return application;
  const product = await LoanProduct.findById(application.product);
  if (!product) throw new ApiError(404, 'LOAN_PRODUCT_NOT_FOUND', 'Loan product not found');
  const interest = calculateSimpleInterest(application.amount, product.annualRatePercent, product.termDays);
  let loan: any;
  await mongoose.connection.transaction(async (session) => {
    [loan] = await Loan.create([{
      user: application.user, application: application._id, principal: application.amount,
      interest, totalRepayable: application.amount + interest,
      dueDate: new Date(Date.now() + product.termDays * 86_400_000),
      reference: `VEL-LON-${application.id.toString().slice(-10).toUpperCase()}`,
    }], { session });
    const reference = loan.reference;
    await postEntries({ system: 'FEES' }, { user: String(application.user) }, application.amount, reference, session);
  });
  return loan;
};

export const repayLoan = (userId: string, loanId: string, naira: number, key: string) => {
  const amount = toKobo(naira);
  return execute({
    userId, key, prefix: 'LRP', type: 'loan_repayment', category: 'loan',
    direction: 'out', amount, description: 'Loan repayment',
  }, async (session, reference) => {
    const loan = await Loan.findOne({ _id: loanId, user: userId, status: 'active' }).session(session);
    if (!loan) throw new ApiError(404, 'LOAN_NOT_FOUND', 'Active loan not found');
    const outstanding = loan.totalRepayable - loan.amountPaid;
    if (amount > outstanding) throw new ApiError(400, 'AMOUNT_EXCEEDS_BALANCE', 'Repayment exceeds outstanding amount');
    const moved = await postEntries({ user: userId }, { system: 'FEES' }, amount, reference, session);
    loan.amountPaid += amount;
    if (loan.amountPaid === loan.totalRepayable) loan.status = 'paid';
    await loan.save({ session });
    await LoanRepayment.create([{ loan: loan._id, user: userId, amount, reference }], { session });
    return { before: moved.fromBalance + amount, after: moved.fromBalance };
  });
};