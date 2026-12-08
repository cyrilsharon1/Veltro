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

  const setupRoute = (req.method === 'GET' || req.method === 'PATCH') && req.originalUrl.split('?')[0] === '/api/v1/users/me';
  const setPinRoute = req.method === 'POST' && req.originalUrl.split('?')[0] === '/api/v1/auth/set-pin';
  if (!setupRoute && !setPinRoute) {
    const profileComplete = await User.exists({
      _id: user._id, dateOfBirth: { $exists: true }, ninEncrypted: { $exists: true },
      profileImage: { $exists: true }, pin: { $exists: true },
    });
    if (!profileComplete) throw new ApiError(403, 'PROFILE_INCOMPLETE', 'Complete your account profile before continuing');
  }

  req.userId = user.id;
  req.role = user.role as Role;
  req.sessionId = payload.sid;
  next();
};
