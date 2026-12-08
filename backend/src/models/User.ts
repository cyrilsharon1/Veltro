import { Schema, model } from 'mongoose';

const schema = new Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  dateOfBirth: Date,
  ninEncrypted: { type: String, select: false },
  profileImage: { type: String, select: false },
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
