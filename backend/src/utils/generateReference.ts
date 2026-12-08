import { randomBytes } from 'crypto';

export const generateReference = (prefix: string) => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `VEL-${prefix}-${date}-${randomBytes(5).toString('hex').toUpperCase()}`;
};
