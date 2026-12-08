import { randomInt } from 'crypto';

export const generateAccountNumber = () => `VEL${randomInt(1_000_000_000, 10_000_000_000)}`;
