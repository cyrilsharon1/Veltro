import type { ClientSession } from 'mongoose';
import { Notification } from '../models/Notification';

export const notify = (user: string, title: string, message: string, session?: ClientSession) =>
  Notification.create([{ user, title, message }], { session });
