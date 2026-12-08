import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/database';
import { User } from '../models/User';
import { Biller } from '../models/Biller';
import { LoanProduct } from '../models/LoanProduct';
import { createUserAccounts } from '../services/accountService';

const run = async () => {
  await connectDatabase();
  const billers: Array<[string, string, string]> = [
    ['MTN Airtime','airtime','MTN'], ['Glo Airtime','airtime','GLO'],
    ['MTN Data','data','MTN-DATA'], ['AEDC Electricity','electricity','AEDC'],
    ['DSTV Cable','cable','DSTV'], ['Smile Internet','internet','SMILE'],
  ];
  for (const [name, category, code] of billers) {
    await Biller.updateOne({ code }, { name, category, code, isActive: true }, { upsert: true });
  }
  await LoanProduct.updateOne({ name: 'Veltro Starter Loan' },
    { name: 'Veltro Starter Loan', minimumAmount: 100000, maximumAmount: 5000000,
      annualRatePercent: 12, termDays: 30, isActive: true }, { upsert: true });
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    let admin = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (!admin) {
      await mongoose.connection.transaction(async (session) => {
        [admin] = await User.create([{ fullName: 'Veltro Administrator',
          email: process.env.ADMIN_EMAIL, phone: process.env.ADMIN_PHONE || '08000000000',
          password: await bcrypt.hash(process.env.ADMIN_PASSWORD!, Number(process.env.BCRYPT_SALT_ROUNDS || 12)),
          role: 'admin', emailVerified: true }], { session });
        await createUserAccounts(admin.id, session);
      });
    }
  }
  console.log('Veltro seed completed');
  await mongoose.disconnect();
};
run().catch(async (error) => { console.error(error); await mongoose.disconnect(); process.exit(1); });
