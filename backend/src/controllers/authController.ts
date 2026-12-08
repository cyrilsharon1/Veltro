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
    { $set: { password: await auth.hash(req.body.password) },
      $unset: { resetTokenHash: 1, resetExpires: 1 } });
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
