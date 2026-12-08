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
