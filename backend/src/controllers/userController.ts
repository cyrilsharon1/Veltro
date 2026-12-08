import type { Request, Response } from 'express';
import { createCipheriv, createHash, randomBytes } from 'crypto';
import { env } from '../config/env';
import { User } from '../models/User';
import { Account } from '../models/Account';
import { ok } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

const profileKey = () => createHash('sha256').update(`veltro-nin-v1:${env.profileDataSecret}`).digest();
const encryptNin = (nin: string) => {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', profileKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(nin, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString('base64url')).join('.');
};

const view = (u: any) => ({
  id: u.id, fullName: u.fullName, email: u.email, phone: u.phone, role: u.role,
  emailVerified: u.emailVerified, phoneVerified: u.phoneVerified,
  dateOfBirth: u.dateOfBirth ?? null, hasNin: Boolean(u.ninEncrypted), profileImage: u.profileImage ?? null,
  pinSet: Boolean(u.pin), profileComplete: Boolean(u.dateOfBirth && u.ninEncrypted && u.profileImage && u.pin),
});

export const getMe = async (req: Request, res: Response) => {
  const user = await User.findById(req.userId).select('+pin +ninEncrypted +profileImage');
  ok(res, 'Profile', view(user));
};

export const updateMe = async (req: Request, res: Response) => {
  const user = await User.findById(req.userId).select('+pin +ninEncrypted +profileImage');
  if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'Profile not found');
  if (req.body.fullName) user.fullName = req.body.fullName;
  if (req.body.phone) {
    user.phone = req.body.phone;
    user.phoneVerified = false;
  }
  if (req.body.dateOfBirth) user.dateOfBirth = new Date(req.body.dateOfBirth);
  if (req.body.nin) user.ninEncrypted = encryptNin(req.body.nin);
  if (req.body.profileImage) {
    const imageData = req.body.profileImage as string;
    const [header, base64] = imageData.split(',');
    const imageBytes = Buffer.from(base64 ?? '', 'base64');
    const isJpeg = header === 'data:image/jpeg;base64' && imageBytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    const isPng = header === 'data:image/png;base64' && imageBytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isWebp = header === 'data:image/webp;base64' && imageBytes.toString('ascii', 0, 4) === 'RIFF' && imageBytes.toString('ascii', 8, 12) === 'WEBP';
    if (!isJpeg && !isPng && !isWebp) throw new ApiError(400, 'INVALID_IMAGE', 'Upload a valid JPG, PNG or WebP image');
    if (imageBytes.length > 2 * 1024 * 1024) {
      throw new ApiError(400, 'IMAGE_TOO_LARGE', 'Profile image must be under 2 MB');
    }
    user.profileImage = imageData;
  }
  await user.save();
  ok(res, 'Profile updated', view(user));
};

export const getAccount = async (req: Request, res: Response) => {
  const account = await Account.findOne({ user: req.userId }).select('accountNumber status createdAt');
  ok(res, 'Account', account);
};
