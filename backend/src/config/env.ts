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
  profileDataSecret: required('PROFILE_DATA_SECRET'),
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  saltRounds: Number(process.env.BCRYPT_SALT_ROUNDS || 12),
  accessExpires: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m',
  refreshDays: Number(process.env.REFRESH_TOKEN_DAYS || 7),
};

export const LIMITS = { maxTransaction: 1_000_000, transferFee: 0 }; // naira
