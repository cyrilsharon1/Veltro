export type Role = 'customer' | 'admin' | 'finance' | 'support';

declare global {
  namespace Express {
    interface Request { userId: string; role: Role; sessionId: string; }
  }
}
