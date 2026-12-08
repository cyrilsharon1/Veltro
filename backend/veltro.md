Your frontend engineer's document is much bigger than what I gave you, so **replace the old code with this**. It asks for the work to be built in phases, so below is the full folder structure plus the code for **Phases 1–3**: setup, authentication, accounts, wallet, deposits, withdrawals, internal transfers, ledger and receipts. I haven't run it, so send me any errors.

## 1. Terminal command to change the structure

Run this **inside `bank-app`**. It deletes the old folders and `server.js`, which is safe only because you haven't pasted code into them.

**Windows (PowerShell), one line**

```powershell
ri config,controllers,middleware,models,routes,utils,server.js -Recurse -Force -ErrorAction SilentlyContinue; $m=@{config='database env';models='User Account Wallet Transaction LedgerAccount LedgerEntry Deposit Withdrawal Transfer BillPayment Savings SavingsGoal SavingsContribution FixedDeposit InterestRecord LoanProduct LoanApplication Loan LoanRepayment LendingOffer LendingAgreement VirtualCard Beneficiary Biller Notification SupportTicket Device AuditLog PlatformSettings';controllers=('auth user wallet deposit withdrawal transfer bill savings fixedDeposit loan lending transaction analytics admin card beneficiary notification support' -replace '(\w+)','$1Controller');routes=('auth user wallet deposit withdrawal transfer bill savings fixedDeposit loan lending transaction analytics admin card beneficiary notification support' -replace '(\w+)','$1Routes');services=('auth account wallet ledger transaction deposit withdrawal transfer bill savings interest loan lending notification receipt analytics' -replace '(\w+)','$1Service');middleware='authMiddleware roleMiddleware errorMiddleware validateMiddleware rateLimitMiddleware';validators='authValidator transactionValidator transferValidator billValidator';utils='generateAccountNumber generateReference calculateInterest ApiError ApiResponse money';jobs='savingsJobs interestJobs loanReminderJobs fixedDepositJobs';types='user transaction wallet'}; $m.Keys | % { $d="src/$_"; mkdir $d -Force > $null; $m[$_] -split ' ' | % { if(!(Test-Path "$d/$_.ts")){ni "$d/$_.ts" > $null} } }; mkdir tests -Force > $null; 'src/app.ts src/server.ts tests/auth.test.ts tests/wallet.test.ts tests/deposit.test.ts tests/transfer.test.ts tests/withdrawal.test.ts tests/bills.test.ts tests/savings.test.ts tests/loans.test.ts .env .env.example .gitignore tsconfig.json README.md' -split ' ' | % { if(!(Test-Path $_)){ni $_ > $null} }
```

**Mac, Linux or Git Bash, one line**

```bash
rm -rf config controllers middleware models routes utils server.js && mkdir -p src/{config,models,controllers,routes,services,middleware,validators,utils,jobs,types} tests && touch src/{app,server}.ts src/config/{database,env}.ts src/models/{User,Account,Wallet,Transaction,LedgerAccount,LedgerEntry,Deposit,Withdrawal,Transfer,BillPayment,Savings,SavingsGoal,SavingsContribution,FixedDeposit,InterestRecord,LoanProduct,LoanApplication,Loan,LoanRepayment,LendingOffer,LendingAgreement,VirtualCard,Beneficiary,Biller,Notification,SupportTicket,Device,AuditLog,PlatformSettings}.ts src/controllers/{auth,user,wallet,deposit,withdrawal,transfer,bill,savings,fixedDeposit,loan,lending,transaction,analytics,admin,card,beneficiary,notification,support}Controller.ts src/routes/{auth,user,wallet,deposit,withdrawal,transfer,bill,savings,fixedDeposit,loan,lending,transaction,analytics,admin,card,beneficiary,notification,support}Routes.ts src/services/{auth,account,wallet,ledger,transaction,deposit,withdrawal,transfer,bill,savings,interest,loan,lending,notification,receipt,analytics}Service.ts src/middleware/{auth,role,error,validate,rateLimit}Middleware.ts src/validators/{auth,transaction,transfer,bill}Validator.ts src/utils/{generateAccountNumber,generateReference,calculateInterest,ApiError,ApiResponse,money}.ts src/jobs/{savings,interest,loanReminder,fixedDeposit}Jobs.ts src/types/{user,transaction,wallet}.ts tests/{auth,wallet,deposit,transfer,withdrawal,bills,savings,loans}.test.ts .env .env.example .gitignore tsconfig.json README.md
```

## 2. Install

```bash
npm init -y
npm install express mongoose dotenv bcryptjs jsonwebtoken zod helmet cors express-rate-limit
npm install -D typescript tsx @types/node @types/express @types/jsonwebtoken @types/cors
npm pkg set type=commonjs scripts.dev="tsx watch src/server.ts" scripts.build="tsc" scripts.start="node dist/server.js"
```

## 3. New folder structure

```
bank-app/
├── src/
│   ├── config/        database, env
│   ├── models/        database schemas
│   ├── controllers/   read request, send response
│   ├── services/      business logic
│   ├── routes/        URLs
│   ├── middleware/    auth, errors, validation, rate limit
│   ├── validators/    input rules
│   ├── utils/         helpers
│   ├── jobs/          scheduled tasks (later)
│   ├── types/
│   ├── app.ts
│   └── server.ts
├── tests/             (later)
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

Files not listed below stay empty until their phase.

## 4. The code

### Root files

**`tsconfig.json`**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["src"]
}
```

**`.env`** (use the same names in `.env.example`, with the secret values left empty)
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_ACCESS_SECRET=put_a_long_random_string_here
CLIENT_URL=http://localhost:3000
BCRYPT_SALT_ROUNDS=12
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_DAYS=7
```

**`.gitignore`**
```
node_modules
dist
.env
```

### App, config, types

**`src/server.ts`**
```ts
import { env } from './config/env';
import { connectDatabase } from './config/database';
import app from './app';

connectDatabase()
  .then(() => app.listen(env.port, () => console.log(`Veltro API on port ${env.port}`)))
  .catch((err) => { console.error(err.message); process.exit(1); });
```

**`src/app.ts`**
```ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { apiLimiter } from './middleware/rateLimitMiddleware';
import { errorHandler, notFound } from './middleware/errorMiddleware';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import walletRoutes from './routes/walletRoutes';
import depositRoutes from './routes/depositRoutes';
import withdrawalRoutes from './routes/withdrawalRoutes';
import transferRoutes from './routes/transferRoutes';
import transactionRoutes from './routes/transactionRoutes';

const app = express();
app.use(helmet(), cors({ origin: env.clientUrl }), apiLimiter);
app.use(express.json(), express.urlencoded({ extended: false }));

app.get('/health', (_req, res) => { res.json({ success: true, message: 'OK' }); });
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1', userRoutes);
app.use('/api/v1/wallet', walletRoutes);
app.use('/api/v1/deposits', depositRoutes);
app.use('/api/v1/withdrawals', withdrawalRoutes);
app.use('/api/v1/transfers', transferRoutes);
app.use('/api/v1/transactions', transactionRoutes);

app.use(notFound, errorHandler);
export default app;
```

**`src/config/env.ts`**
```ts
import 'dotenv/config';

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env`);
  return value;
};

export const env = {
  port: Number(process.env.PORT || 5000),
  mongoUri: required('MONGO_URI'),
  jwtSecret: required('JWT_ACCESS_SECRET'),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  saltRounds: Number(process.env.BCRYPT_SALT_ROUNDS || 12),
  accessExpires: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m',
  refreshDays: Number(process.env.REFRESH_TOKEN_DAYS || 7),
};

export const LIMITS = { maxTransaction: 1_000_000, transferFee: 0 }; // naira
```

**`src/config/database.ts`**
```ts
import mongoose from 'mongoose';
import { env } from './env';

export const connectDatabase = async () => {
  await mongoose.connect(env.mongoUri);
  console.log('MongoDB connected');
};
```

**`src/types/user.ts`**
```ts
export type Role = 'customer' | 'admin' | 'finance' | 'support';

declare global {
  namespace Express {
    interface Request { userId: string; role: Role; sessionId: string; }
  }
}
```

### Utils

**`src/utils/ApiError.ts`**
```ts
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}
```

**`src/utils/ApiResponse.ts`**
```ts
import type { Response } from 'express';

export const ok = (res: Response, message: string, data: unknown = {}, status = 200) => {
  res.status(status).json({ success: true, message, data });
};
```

**`src/utils/money.ts`** (money is stored in kobo)
```ts
export const toKobo = (naira: number) => Math.round(naira * 100);
export const toNaira = (kobo: number) => kobo / 100;
```

**`src/utils/generateAccountNumber.ts`**
```ts
import { randomInt } from 'crypto';

export const generateAccountNumber = () => `VEL${randomInt(1_000_000_000, 10_000_000_000)}`;
```

**`src/utils/generateReference.ts`**
```ts
import { randomBytes } from 'crypto';

export const generateReference = (prefix: string) => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `VEL-${prefix}-${date}-${randomBytes(5).toString('hex').toUpperCase()}`;
};
```

### Models

**`src/models/User.ts`**
```ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  pin: { type: String, select: false },
  role: { type: String, enum: ['customer', 'admin', 'finance', 'support'], default: 'customer' },
  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },
  passwordAttempts: { type: Number, default: 0 },
  passwordLockedUntil: Date,
  pinAttempts: { type: Number, default: 0 },
  pinLockedUntil: Date,
  resetTokenHash: { type: String, select: false },
  resetExpires: Date,
}, { timestamps: true });

export const User = model('User', schema);
```

**`src/models/Account.ts`**
```ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  accountNumber: { type: String, required: true, unique: true },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
}, { timestamps: true });

export const Account = model('Account', schema);
```

**`src/models/Wallet.ts`**
```ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  availableBalance: { type: Number, default: 0, min: 0 },
  pendingBalance: { type: Number, default: 0, min: 0 },
  isFrozen: { type: Boolean, default: false },
}, { timestamps: true });

export const Wallet = model('Wallet', schema);
```

**`src/models/LedgerAccount.ts`**
```ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  code: { type: String, required: true, unique: true },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export const LedgerAccount = model('LedgerAccount', schema);
```

**`src/models/LedgerEntry.ts`**
```ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  reference: { type: String, required: true, index: true },
  accountCode: { type: String, required: true, index: true },
  direction: { type: String, enum: ['debit', 'credit'], required: true },
  amount: { type: Number, required: true, min: 1 },
}, { timestamps: true });

export const LedgerEntry = model('LedgerEntry', schema);
```

**`src/models/Transaction.ts`**
```ts
import { Schema, model } from 'mongoose';

const party = { name: String, accountNumber: String };

const schema = new Schema({
  reference: { type: String, required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  category: { type: String, required: true },
  direction: { type: String, enum: ['in', 'out'], required: true },
  amount: { type: Number, required: true },
  fee: { type: Number, default: 0 },
  total: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'successful', 'failed', 'reversed', 'cancelled'], default: 'successful' },
  description: String,
  sender: party,
  recipient: party,
  balanceBefore: Number,
  balanceAfter: Number,
  idempotencyKey: String,
  fingerprint: String,
}, { timestamps: true });

schema.index({ reference: 1, user: 1 }, { unique: true });
schema.index(
  { user: 1, idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } }
);

export const Transaction = model('Transaction', schema);
```

**`src/models/Deposit.ts`**
```ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reference: { type: String, required: true, unique: true },
  amount: { type: Number, required: true },
}, { timestamps: true });

export const Deposit = model('Deposit', schema);
```

**`src/models/Withdrawal.ts`**
```ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reference: { type: String, required: true, unique: true },
  amount: { type: Number, required: true },
}, { timestamps: true });

export const Withdrawal = model('Withdrawal', schema);
```

**`src/models/Device.ts`** (login sessions)
```ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true, index: true },
  userAgent: String,
  ip: String,
  expiresAt: { type: Date, required: true },
  revoked: { type: Boolean, default: false },
}, { timestamps: true });

export const Device = model('Device', schema);
```

**`src/models/Notification.ts`**
```ts
import { Schema, model } from 'mongoose';

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: String,
  message: String,
  read: { type: Boolean, default: false },
}, { timestamps: true });

export const Notification = model('Notification', schema);
```

### Middleware

**`src/middleware/authMiddleware.ts`**
```ts
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User';
import { Device } from '../models/Device';
import { ApiError } from '../utils/ApiError';
import type { Role } from '../types/user';

export const requireAuth = async (req: Request, _res: Response, next: NextFunction) => {
  const denied = new ApiError(401, 'UNAUTHENTICATED', 'Please log in');
  let payload: { sub: string; sid: string };
  try {
    const token = req.headers.authorization?.split(' ')[1] ?? '';
    payload = jwt.verify(token, env.jwtSecret) as { sub: string; sid: string };
  } catch {
    throw denied;
  }
  const user = await User.findById(payload.sub);
  const session = await Device.exists({ _id: payload.sid, revoked: false });
  if (!user || !session) throw denied;

  req.userId = user.id;
  req.role = user.role as Role;
  req.sessionId = payload.sid;
  next();
};
```

**`src/middleware/errorMiddleware.ts`**
```ts
import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

export const notFound = () => {
  throw new ApiError(404, 'NOT_FOUND', 'Endpoint not found');
};

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  let status = 500, code = 'SERVER_ERROR', message = 'Something went wrong';

  if (err instanceof ApiError) ({ status, code, message } = err);
  else if (err instanceof ZodError) {
    status = 422; code = 'VALIDATION_ERROR';
    message = err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
  } else if (err.code === 11000) {
    status = 409; code = 'DUPLICATE'; message = 'Record already exists';
  } else if (err.name === 'CastError' || err.type === 'entity.parse.failed') {
    status = 400; code = 'BAD_REQUEST'; message = 'Invalid request';
  } else console.error(err);

  res.status(status).json({ success: false, message, error: { code } });
};
```

**`src/middleware/validateMiddleware.ts`**
```ts
import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';
import { ApiError } from '../utils/ApiError';

export const validate = (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
  req.body = schema.parse(req.body ?? {});
  next();
};

export const requireIdempotencyKey = (req: Request, _res: Response, next: NextFunction) => {
  const key = req.get('Idempotency-Key');
  if (!key || key.length < 8 || key.length > 100) {
    throw new ApiError(400, 'IDEMPOTENCY_KEY_REQUIRED', 'Send an Idempotency-Key header (8-100 characters)');
  }
  next();
};
```

**`src/middleware/rateLimitMiddleware.ts`**
```ts
import rateLimit from 'express-rate-limit';

const make = (limit: number) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  message: { success: false, message: 'Too many requests', error: { code: 'RATE_LIMITED' } },
});

export const apiLimiter = make(300);
export const authLimiter = make(30);
```

### Validators

**`src/validators/authValidator.ts`**
```ts
import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email());
const password = z.string().min(8).max(72);
const phone = z.string().regex(/^0\d{10}$/, 'Use an 11-digit number');
const fullName = z.string().trim().min(3).max(80);
export const pin = z.string().regex(/^\d{4}$/, 'PIN must be 4 digits');

export const registerSchema = z.object({ fullName, email, phone, password });
export const loginSchema = z.object({ email, password: z.string().min(1).max(72) });
export const refreshSchema = z.object({ refreshToken: z.string().min(10) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(10), password });
export const codeSchema = z.object({ code: z.string() });
export const pinSchema = z.object({ pin });
export const changePasswordSchema = z.object({ currentPassword: z.string().max(72), newPassword: password });
export const changePinSchema = z.object({ currentPin: pin, newPin: pin });
export const profileSchema = z.object({ fullName: fullName.optional(), phone: phone.optional() });
```

**`src/validators/transactionValidator.ts`**
```ts
import { z } from 'zod';
import { LIMITS } from '../config/env';
import { pin } from './authValidator';

export const amount = z.coerce.number().positive().max(LIMITS.maxTransaction)
  .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, 'Maximum of 2 decimal places');

export const depositSchema = z.object({ amount });
export const withdrawalSchema = z.object({ amount, pin });
```

**`src/validators/transferValidator.ts`**
```ts
import { z } from 'zod';
import { pin } from './authValidator';
import { amount } from './transactionValidator';

export const transferSchema = z.object({
  accountNumber: z.string().regex(/^VEL\d{10}$/),
  amount,
  pin,
  narration: z.string().trim().max(100).optional(),
});
```

### Services

**`src/services/notificationService.ts`**
```ts
import type { ClientSession } from 'mongoose';
import { Notification } from '../models/Notification';

export const notify = (user: string, title: string, message: string, session?: ClientSession) =>
  Notification.create([{ user, title, message }], { session });
```

**`src/services/accountService.ts`**
```ts
import type { ClientSession } from 'mongoose';
import { Account } from '../models/Account';
import { Wallet } from '../models/Wallet';
import { LedgerAccount } from '../models/LedgerAccount';
import { generateAccountNumber } from '../utils/generateAccountNumber';
import { ApiError } from '../utils/ApiError';

export const createUserAccounts = async (userId: string, session: ClientSession) => {
  await Account.create([{ user: userId, accountNumber: generateAccountNumber() }], { session });
  await Wallet.create([{ user: userId }], { session });
  await LedgerAccount.create([{ code: `WALLET:${userId}`, user: userId }], { session });
};

export const getActiveAccount = async (userId: string, session?: ClientSession) => {
  const account = await Account.findOne({ user: userId }).session(session ?? null);
  if (!account) throw new ApiError(404, 'ACCOUNT_NOT_FOUND', 'Account not found');
  if (account.status !== 'active') throw new ApiError(403, 'ACCOUNT_SUSPENDED', 'Account is suspended');
  return account;
};
```

**`src/services/authService.ts`**
```ts
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { createHash, randomBytes } from 'crypto';
import { env } from '../config/env';
import { User } from '../models/User';
import { Device } from '../models/Device';
import { createUserAccounts } from './accountService';
import { notify } from './notificationService';
import { ApiError } from '../utils/ApiError';

export const sha = (value: string) => createHash('sha256').update(value).digest('hex');
export const hash = (value: string) => bcrypt.hash(value, env.saltRounds);

const accessToken = (userId: string, sessionId: string) =>
  jwt.sign({ sub: userId, sid: sessionId }, env.jwtSecret,
    { expiresIn: env.accessExpires as jwt.SignOptions['expiresIn'] });

export const startSession = async (userId: string, userAgent?: string, ip?: string) => {
  const refreshToken = randomBytes(48).toString('hex');
  const device = await Device.create({
    user: userId, tokenHash: sha(refreshToken), userAgent, ip,
    expiresAt: new Date(Date.now() + env.refreshDays * 86_400_000),
  });
  return { accessToken: accessToken(userId, device.id), refreshToken };
};

export const refreshSession = async (token: string) => {
  const refreshToken = randomBytes(48).toString('hex');
  const device = await Device.findOneAndUpdate(
    { tokenHash: sha(token), revoked: false, expiresAt: { $gt: new Date() } },
    { tokenHash: sha(refreshToken) },
    { returnDocument: 'after' }
  );
  if (!device) throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Please log in again');
  return { accessToken: accessToken(String(device.user), device.id), refreshToken };
};

export const registerUser = async (data: { fullName: string; email: string; phone: string; password: string }) => {
  const password = await hash(data.password);
  let userId = '';
  await mongoose.connection.transaction(async (session) => {
    const [user] = await User.create([{ ...data, password }], { session });
    userId = user.id;
    await createUserAccounts(userId, session);
    await notify(userId, 'Welcome to Veltro', 'Your account has been created', session);
  });
  return userId;
};

// checks a password or PIN, locking for 15 minutes after 5 wrong tries
export const verifySecret = async (userId: string, kind: 'password' | 'pin', value: string) => {
  const attempts = `${kind}Attempts`;
  const lockedUntil = `${kind}LockedUntil`;
  const locked = new ApiError(429, 'LOCKED', 'Too many wrong attempts. Try again in 15 minutes');

  const user = await User.findOneAndUpdate(
    { _id: userId, [lockedUntil]: { $not: { $gt: new Date() } } },
    { $inc: { [attempts]: 1 } },
    { returnDocument: 'after' }
  ).select(`+${kind}`);
  if (!user) throw locked;

  const stored = user.get(kind);
  if (!stored) throw new ApiError(400, 'PIN_NOT_SET', 'Create a transaction PIN first');

  const count = Number(user.get(attempts));
  if (count <= 5 && (await bcrypt.compare(value, stored))) {
    await User.updateOne({ _id: userId }, { [attempts]: 0 });
    return;
  }
  if (count >= 5) {
    await User.updateOne({ _id: userId },
      { [attempts]: 0, [lockedUntil]: new Date(Date.now() + 15 * 60_000) });
    throw locked;
  }
  throw kind === 'pin'
    ? new ApiError(403, 'INVALID_PIN', 'Incorrect transaction PIN')
    : new ApiError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
};
```

**`src/services/ledgerService.ts`**
```ts
import type { ClientSession } from 'mongoose';
import { Wallet } from '../models/Wallet';
import { LedgerEntry } from '../models/LedgerEntry';
import { ApiError } from '../utils/ApiError';

type Party = { user: string } | { system: 'DEMO_CASH' | 'FEES' };
const codeOf = (p: Party) => ('user' in p ? `WALLET:${p.user}` : `SYSTEM:${p.system}`);

const changeWallet = async (userId: string, delta: number, session: ClientSession) => {
  const filter: Record<string, unknown> = { user: userId, isFrozen: false };
  if (delta < 0) filter.availableBalance = { $gte: -delta };

  const wallet = await Wallet.findOneAndUpdate(
    filter, { $inc: { availableBalance: delta } }, { returnDocument: 'after', session });
  if (wallet) return wallet.availableBalance;

  const current = await Wallet.findOne({ user: userId }).session(session);
  if (current?.isFrozen) throw new ApiError(403, 'WALLET_FROZEN', 'Wallet is frozen');
  throw new ApiError(400, 'INSUFFICIENT_BALANCE', 'Insufficient wallet balance');
};

// double entry: debit one side, credit the other
export const postEntries = async (
  from: Party, to: Party, amount: number, reference: string, session: ClientSession
) => {
  const fromBalance = 'user' in from ? await changeWallet(from.user, -amount, session) : 0;
  const toBalance = 'user' in to ? await changeWallet(to.user, amount, session) : 0;
  await LedgerEntry.create([
    { reference, accountCode: codeOf(from), direction: 'debit', amount },
    { reference, accountCode: codeOf(to), direction: 'credit', amount },
  ], { session, ordered: true });
  return { fromBalance, toBalance };
};

export const ledgerBalance = async (userId: string) => {
  const [row] = await LedgerEntry.aggregate([
    { $match: { accountCode: `WALLET:${userId}` } },
    { $group: { _id: null, total: { $sum: {
      $cond: [{ $eq: ['$direction', 'credit'] }, '$amount', { $multiply: ['$amount', -1] }],
    } } } },
  ]);
  return row?.total ?? 0;
};
```

**`src/services/transactionService.ts`**
```ts
import mongoose, { type ClientSession } from 'mongoose';
import { Transaction } from '../models/Transaction';
import { generateReference } from '../utils/generateReference';
import { ApiError } from '../utils/ApiError';

type Party = { name: string; accountNumber: string };

interface Operation {
  userId: string; key: string; prefix: string; type: string; category: string;
  direction: 'in' | 'out'; amount: number; fee?: number; description: string;
  sender?: Party; recipient?: Party;
}

// runs a money operation once only, and all or nothing
export const execute = async (
  op: Operation,
  move: (session: ClientSession, reference: string) => Promise<{ before: number; after: number }>
) => {
  const fingerprint = `${op.type}:${op.amount}:${op.recipient?.accountNumber ?? ''}`;

  const findEarlier = async () => {
    const earlier = await Transaction.findOne({ user: op.userId, idempotencyKey: op.key });
    if (earlier && earlier.fingerprint !== fingerprint) {
      throw new ApiError(409, 'IDEMPOTENCY_KEY_REUSED', 'This key was used for a different request');
    }
    return earlier;
  };

  const earlier = await findEarlier();
  if (earlier) return earlier;

  const reference = generateReference(op.prefix);
  const fee = op.fee ?? 0;
  try {
    let id = '';
    await mongoose.connection.transaction(async (session) => {
      const [tx] = await Transaction.create([{
        reference, user: op.userId, type: op.type, category: op.category,
        direction: op.direction, amount: op.amount, fee, total: op.amount + fee,
        description: op.description, sender: op.sender, recipient: op.recipient,
        idempotencyKey: op.key, fingerprint,
      }], { session });
      const { before, after } = await move(session, reference);
      tx.balanceBefore = before;
      tx.balanceAfter = after;
      await tx.save({ session });
      id = tx.id;
    });
    return (await Transaction.findById(id))!;
  } catch (err) {
    const done = await findEarlier();
    if (done) return done;
    throw err;
  }
};
```

**`src/services/depositService.ts`**
```ts
import { Deposit } from '../models/Deposit';
import { execute } from './transactionService';
import { postEntries } from './ledgerService';
import { getActiveAccount } from './accountService';
import { notify } from './notificationService';
import { toKobo, toNaira } from '../utils/money';

export const demoDeposit = (userId: string, naira: number, key: string) => {
  const amount = toKobo(naira);
  return execute({
    userId, key, prefix: 'DEP', type: 'demo_deposit', category: 'deposit',
    direction: 'in', amount, description: 'Demo deposit',
  }, async (session, reference) => {
    await getActiveAccount(userId, session);
    const { toBalance } = await postEntries(
      { system: 'DEMO_CASH' }, { user: userId }, amount, reference, session);
    await Deposit.create([{ user: userId, reference, amount }], { session });
    await notify(userId, 'Deposit received', `₦${toNaira(amount)} added to your wallet`, session);
    return { before: toBalance - amount, after: toBalance };
  });
};
```

**`src/services/withdrawalService.ts`**
```ts
import { Withdrawal } from '../models/Withdrawal';
import { execute } from './transactionService';
import { postEntries } from './ledgerService';
import { getActiveAccount } from './accountService';
import { verifySecret } from './authService';
import { notify } from './notificationService';
import { toKobo, toNaira } from '../utils/money';

export const demoWithdrawal = async (userId: string, naira: number, pin: string, key: string) => {
  await verifySecret(userId, 'pin', pin);
  const amount = toKobo(naira);
  return execute({
    userId, key, prefix: 'WDL', type: 'demo_withdrawal', category: 'withdrawal',
    direction: 'out', amount, description: 'Demo withdrawal',
  }, async (session, reference) => {
    await getActiveAccount(userId, session);
    const { fromBalance } = await postEntries(
      { user: userId }, { system: 'DEMO_CASH' }, amount, reference, session);
    await Withdrawal.create([{ user: userId, reference, amount }], { session });
    await notify(userId, 'Withdrawal made', `₦${toNaira(amount)} left your wallet`, session);
    return { before: fromBalance + amount, after: fromBalance };
  });
};
```

**`src/services/transferService.ts`**
```ts
import { Account } from '../models/Account';
import { User } from '../models/User';
import { Transaction } from '../models/Transaction';
import { LIMITS } from '../config/env';
import { execute } from './transactionService';
import { postEntries } from './ledgerService';
import { getActiveAccount } from './accountService';
import { verifySecret } from './authService';
import { notify } from './notificationService';
import { toKobo, toNaira } from '../utils/money';
import { ApiError } from '../utils/ApiError';

export const findRecipient = async (accountNumber: string) => {
  const account = await Account.findOne({ accountNumber, status: 'active' });
  const user = account && (await User.findById(account.user));
  if (!account || !user) throw new ApiError(404, 'RECIPIENT_NOT_FOUND', 'Recipient not found');
  return { userId: user.id as string, name: user.fullName, accountNumber };
};

export const internalTransfer = async (
  userId: string,
  input: { accountNumber: string; amount: number; pin: string; narration?: string },
  key: string
) => {
  await verifySecret(userId, 'pin', input.pin);
  const recipient = await findRecipient(input.accountNumber);
  if (recipient.userId === userId) {
    throw new ApiError(400, 'SELF_TRANSFER', 'You cannot transfer to yourself');
  }
  const own = await getActiveAccount(userId);
  const me = await User.findById(userId);
  const sender = { name: me!.fullName, accountNumber: own.accountNumber };
  const to = { name: recipient.name, accountNumber: recipient.accountNumber };

  const amount = toKobo(input.amount);
  const fee = toKobo(LIMITS.transferFee);
  const description = input.narration || 'Veltro transfer';

  return execute({
    userId, key, prefix: 'TRF', type: 'transfer_sent', category: 'transfer',
    direction: 'out', amount, fee, description, sender, recipient: to,
  }, async (session, reference) => {
    await getActiveAccount(userId, session);
    await getActiveAccount(recipient.userId, session);

    const moved = await postEntries(
      { user: userId }, { user: recipient.userId }, amount, reference, session);
    let after = moved.fromBalance;
    if (fee > 0) {
      after = (await postEntries({ user: userId }, { system: 'FEES' }, fee, reference, session)).fromBalance;
    }

    await Transaction.create([{
      reference, user: recipient.userId, type: 'transfer_received', category: 'transfer',
      direction: 'in', amount, total: amount, description, sender, recipient: to,
      balanceBefore: moved.toBalance - amount, balanceAfter: moved.toBalance,
    }], { session });
    await notify(userId, 'Transfer sent', `₦${toNaira(amount)} to ${to.name}`, session);
    await notify(recipient.userId, 'Money received', `₦${toNaira(amount)} from ${sender.name}`, session);

    return { before: moved.fromBalance + amount, after };
  });
};
```

**`src/services/receiptService.ts`**
```ts
import { toNaira } from '../utils/money';

export const receipt = (t: any) => ({
  brand: 'Veltro',
  id: t.id,
  reference: t.reference,
  type: t.type,
  category: t.category,
  direction: t.direction,
  amount: toNaira(t.amount),
  fee: toNaira(t.fee),
  total: toNaira(t.total),
  status: t.status,
  description: t.description,
  sender: t.sender,
  recipient: t.recipient,
  balanceBefore: toNaira(t.balanceBefore),
  balanceAfter: toNaira(t.balanceAfter),
  date: t.createdAt,
});
```

### Controllers

**`src/controllers/authController.ts`**
```ts
import type { Request, Response } from 'express';
import { randomBytes } from 'crypto';
import { User } from '../models/User';
import { Device } from '../models/Device';
import * as auth from '../services/authService';
import { notify } from '../services/notificationService';
import { ApiError } from '../utils/ApiError';
import { ok } from '../utils/ApiResponse';

export const register = async (req: Request, res: Response) => {
  const userId = await auth.registerUser(req.body);
  const tokens = await auth.startSession(userId, req.get('user-agent'), req.ip);
  ok(res, 'Registration successful', tokens, 201);
};

export const login = async (req: Request, res: Response) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
  await auth.verifySecret(user.id, 'password', req.body.password);
  const tokens = await auth.startSession(user.id, req.get('user-agent'), req.ip);
  await notify(user.id, 'New login', `Login from ${req.get('user-agent') ?? 'unknown device'}`);
  ok(res, 'Login successful', tokens);
};

export const refresh = async (req: Request, res: Response) => {
  ok(res, 'Token refreshed', await auth.refreshSession(req.body.refreshToken));
};

export const logout = async (req: Request, res: Response) => {
  await Device.updateOne({ _id: req.sessionId }, { revoked: true });
  ok(res, 'Logged out');
};

export const sessions = async (req: Request, res: Response) => {
  const list = await Device.find({ user: req.userId })
    .select('userAgent ip revoked createdAt expiresAt').sort({ createdAt: -1 }).limit(30);
  ok(res, 'Login history', list);
};

export const revokeSession = async (req: Request, res: Response) => {
  await Device.updateOne({ _id: req.params.id, user: req.userId }, { revoked: true });
  ok(res, 'Session removed');
};

export const forgotPassword = async (req: Request, res: Response) => {
  const token = randomBytes(24).toString('hex');
  const user = await User.findOneAndUpdate(
    { email: req.body.email },
    { resetTokenHash: auth.sha(token), resetExpires: new Date(Date.now() + 15 * 60_000) });
  if (user) console.log(`[SIMULATED EMAIL] Reset token for ${user.email}: ${token}`);
  ok(res, 'If that email exists, a reset token has been sent');
};

export const resetPassword = async (req: Request, res: Response) => {
  const user = await User.findOneAndUpdate(
    { resetTokenHash: auth.sha(req.body.token), resetExpires: { $gt: new Date() } },
    { password: await auth.hash(req.body.password), $unset: { resetTokenHash: 1, resetExpires: 1 } });
  if (!user) throw new ApiError(400, 'INVALID_TOKEN', 'Invalid or expired token');
  await Device.updateMany({ user: user._id }, { revoked: true });
  ok(res, 'Password reset');
};

export const changePassword = async (req: Request, res: Response) => {
  await auth.verifySecret(req.userId, 'password', req.body.currentPassword);
  await User.updateOne({ _id: req.userId }, { password: await auth.hash(req.body.newPassword) });
  await Device.updateMany({ user: req.userId, _id: { $ne: req.sessionId } }, { revoked: true });
  ok(res, 'Password changed');
};

const verify = (field: 'emailVerified' | 'phoneVerified') => async (req: Request, res: Response) => {
  if (req.body.code !== '123456') throw new ApiError(400, 'INVALID_CODE', 'Demo code is 123456');
  await User.updateOne({ _id: req.userId }, { [field]: true });
  ok(res, 'Verified');
};
export const verifyEmail = verify('emailVerified');
export const verifyPhone = verify('phoneVerified');

export const setPin = async (req: Request, res: Response) => {
  const result = await User.updateOne(
    { _id: req.userId, pin: { $exists: false } }, { pin: await auth.hash(req.body.pin) });
  if (!result.modifiedCount) throw new ApiError(409, 'PIN_EXISTS', 'PIN already set. Use change-pin');
  ok(res, 'PIN created', {}, 201);
};

export const verifyPin = async (req: Request, res: Response) => {
  await auth.verifySecret(req.userId, 'pin', req.body.pin);
  ok(res, 'PIN correct');
};

export const changePin = async (req: Request, res: Response) => {
  await auth.verifySecret(req.userId, 'pin', req.body.currentPin);
  await User.updateOne({ _id: req.userId }, { pin: await auth.hash(req.body.newPin) });
  ok(res, 'PIN changed');
};
```

**`src/controllers/userController.ts`**
```ts
import type { Request, Response } from 'express';
import { User } from '../models/User';
import { Account } from '../models/Account';
import { ok } from '../utils/ApiResponse';

const view = (u: any) => ({
  id: u.id, fullName: u.fullName, email: u.email, phone: u.phone, role: u.role,
  emailVerified: u.emailVerified, phoneVerified: u.phoneVerified,
});

export const getMe = async (req: Request, res: Response) => {
  ok(res, 'Profile', view(await User.findById(req.userId)));
};

export const updateMe = async (req: Request, res: Response) => {
  const update = { ...req.body, ...(req.body.phone && { phoneVerified: false }) };
  const user = await User.findByIdAndUpdate(req.userId, update, { returnDocument: 'after' });
  ok(res, 'Profile updated', view(user));
};

export const getAccount = async (req: Request, res: Response) => {
  const account = await Account.findOne({ user: req.userId }).select('accountNumber status createdAt');
  ok(res, 'Account', account);
};
```

**`src/controllers/walletController.ts`**
```ts
import type { Request, Response } from 'express';
import { Wallet } from '../models/Wallet';
import { ledgerBalance } from '../services/ledgerService';
import { toNaira } from '../utils/money';
import { ok } from '../utils/ApiResponse';

export const getWallet = async (req: Request, res: Response) => {
  const w = (await Wallet.findOne({ user: req.userId }))!;
  const ledger = await ledgerBalance(req.userId);
  ok(res, 'Wallet', {
    availableBalance: toNaira(w.availableBalance),
    pendingBalance: toNaira(w.pendingBalance),
    isFrozen: w.isFrozen,
    reconciled: ledger === w.availableBalance,
  });
};
```

**`src/controllers/depositController.ts`**
```ts
import type { Request, Response } from 'express';
import { demoDeposit } from '../services/depositService';
import { receipt } from '../services/receiptService';
import { ok } from '../utils/ApiResponse';

export const deposit = async (req: Request, res: Response) => {
  const tx = await demoDeposit(req.userId, req.body.amount, req.get('Idempotency-Key')!);
  ok(res, 'Demo deposit successful', receipt(tx), 201);
};
```

**`src/controllers/withdrawalController.ts`**
```ts
import type { Request, Response } from 'express';
import { demoWithdrawal } from '../services/withdrawalService';
import { receipt } from '../services/receiptService';
import { ok } from '../utils/ApiResponse';

export const withdraw = async (req: Request, res: Response) => {
  const tx = await demoWithdrawal(req.userId, req.body.amount, req.body.pin, req.get('Idempotency-Key')!);
  ok(res, 'Demo withdrawal successful', receipt(tx), 201);
};
```

**`src/controllers/transferController.ts`**
```ts
import type { Request, Response } from 'express';
import { findRecipient, internalTransfer } from '../services/transferService';
import { receipt } from '../services/receiptService';
import { LIMITS } from '../config/env';
import { ok } from '../utils/ApiResponse';

export const verifyRecipient = async (req: Request, res: Response) => {
  const { name, accountNumber } = await findRecipient(String(req.params.accountNumber));
  ok(res, 'Recipient found', { name, accountNumber, fee: LIMITS.transferFee });
};

export const transfer = async (req: Request, res: Response) => {
  const tx = await internalTransfer(req.userId, req.body, req.get('Idempotency-Key')!);
  ok(res, 'Transfer completed successfully', receipt(tx), 201);
};

export const interbank = (_req: Request, res: Response) => {
  ok(res, 'Interbank transfers are Coming Soon', { available: false });
};
```

**`src/controllers/transactionController.ts`**
```ts
import type { Request, Response } from 'express';
import { Transaction } from '../models/Transaction';
import { receipt } from '../services/receiptService';
import { ApiError } from '../utils/ApiError';
import { ok } from '../utils/ApiResponse';

export const list = async (req: Request, res: Response) => {
  const { type, category, status, search } = req.query;
  const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
  const filter: Record<string, unknown> = { user: req.userId };
  if (type) filter.type = String(type);
  if (category) filter.category = String(category);
  if (status) filter.status = String(status);
  if (search) {
    const text = new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ reference: text }, { description: text }];
  }
  const items = await Transaction.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20);
  ok(res, 'Transactions', { page, items: items.map(receipt) });
};

export const getOne = async (req: Request, res: Response) => {
  const tx = await Transaction.findOne({ _id: req.params.id, user: req.userId });
  if (!tx) throw new ApiError(404, 'NOT_FOUND', 'Transaction not found');
  ok(res, 'Transaction', receipt(tx));
};
```

### Routes

**`src/routes/authRoutes.ts`**
```ts
import { Router } from 'express';
import * as c from '../controllers/authController';
import * as v from '../validators/authValidator';
import { validate } from '../middleware/validateMiddleware';
import { requireAuth } from '../middleware/authMiddleware';
import { authLimiter } from '../middleware/rateLimitMiddleware';

const r = Router();
r.use(authLimiter);
r.post('/register', validate(v.registerSchema), c.register);
r.post('/login', validate(v.loginSchema), c.login);
r.post('/refresh', validate(v.refreshSchema), c.refresh);
r.post('/forgot-password', validate(v.forgotSchema), c.forgotPassword);
r.post('/reset-password', validate(v.resetSchema), c.resetPassword);

r.use(requireAuth);
r.post('/logout', c.logout);
r.get('/sessions', c.sessions);
r.delete('/sessions/:id', c.revokeSession);
r.post('/verify-email', validate(v.codeSchema), c.verifyEmail);
r.post('/verify-phone', validate(v.codeSchema), c.verifyPhone);
r.post('/change-password', validate(v.changePasswordSchema), c.changePassword);
r.post('/set-pin', validate(v.pinSchema), c.setPin);
r.post('/verify-pin', validate(v.pinSchema), c.verifyPin);
r.post('/change-pin', validate(v.changePinSchema), c.changePin);
export default r;
```

**`src/routes/userRoutes.ts`**
```ts
import { Router } from 'express';
import * as c from '../controllers/userController';
import { requireAuth } from '../middleware/authMiddleware';
import { validate } from '../middleware/validateMiddleware';
import { profileSchema } from '../validators/authValidator';

const r = Router();
r.get('/users/me', requireAuth, c.getMe);
r.patch('/users/me', requireAuth, validate(profileSchema), c.updateMe);
r.get('/accounts/me', requireAuth, c.getAccount);
export default r;
```

**`src/routes/walletRoutes.ts`**
```ts
import { Router } from 'express';
import { getWallet } from '../controllers/walletController';
import { requireAuth } from '../middleware/authMiddleware';

const r = Router();
r.get('/', requireAuth, getWallet);
export default r;
```

**`src/routes/depositRoutes.ts`**
```ts
import { Router } from 'express';
import { deposit } from '../controllers/depositController';
import { requireAuth } from '../middleware/authMiddleware';
import { validate, requireIdempotencyKey } from '../middleware/validateMiddleware';
import { depositSchema } from '../validators/transactionValidator';

const r = Router();
r.post('/demo', requireAuth, requireIdempotencyKey, validate(depositSchema), deposit);
export default r;
```

**`src/routes/withdrawalRoutes.ts`**
```ts
import { Router } from 'express';
import { withdraw } from '../controllers/withdrawalController';
import { requireAuth } from '../middleware/authMiddleware';
import { validate, requireIdempotencyKey } from '../middleware/validateMiddleware';
import { withdrawalSchema } from '../validators/transactionValidator';

const r = Router();
r.post('/demo', requireAuth, requireIdempotencyKey, validate(withdrawalSchema), withdraw);
export default r;
```

**`src/routes/transferRoutes.ts`**
```ts
import { Router } from 'express';
import * as c from '../controllers/transferController';
import { requireAuth } from '../middleware/authMiddleware';
import { validate, requireIdempotencyKey } from '../middleware/validateMiddleware';
import { transferSchema } from '../validators/transferValidator';

const r = Router();
r.use(requireAuth);
r.get('/verify/:accountNumber', c.verifyRecipient);
r.post('/internal', requireIdempotencyKey, validate(transferSchema), c.transfer);
r.get('/interbank', c.interbank);
export default r;
```

**`src/routes/transactionRoutes.ts`**
```ts
import { Router } from 'express';
import * as c from '../controllers/transactionController';
import { requireAuth } from '../middleware/authMiddleware';

const r = Router();
r.use(requireAuth);
r.get('/', c.list);
r.get('/:id', c.getOne);
r.get('/:id/receipt', c.getOne);
export default r;
```

## 5. Run and test

```bash
npm run dev
```

In Postman (x-www-form-urlencoded still works), use `http://localhost:5000/api/v1`:

1. `POST /auth/register` with fullName, email, phone, password
2. Put the `accessToken` in **Authorization → Bearer Token**
3. `POST /auth/set-pin` with pin
4. `POST /deposits/demo` with amount, plus a header `Idempotency-Key: {{$guid}}`
5. `POST /withdrawals/demo` with amount and pin, plus the same header
6. Register a second user, then `POST /transfers/internal` with accountNumber, amount, pin, plus the header

## Still to build

Phases 4–9: bills and beneficiaries, savings and fixed deposits, loans and P2P lending, cards, notification and analytics endpoints, support, admin, then tests, Swagger, Postman collection, seed data, README and deployment. Get this part running first, then say **"Phase 4"**.
