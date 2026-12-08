import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

process.env.JWT_ACCESS_SECRET = 'test-secret-that-is-at-least-32-characters';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/placeholder';
process.env.BCRYPT_SALT_ROUNDS = '4';
process.env.CLIENT_URL = 'http://localhost';

let repl: MongoMemoryReplSet;
let app: any;

beforeAll(async () => {
  repl = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
  await mongoose.connect(repl.getUri('veltro'));
  process.env.MONGO_URI = repl.getUri('veltro');
  app = (await import('../src/app')).default;
}, 600000);

afterAll(async () => {
  await mongoose.disconnect();
  await repl?.stop();
});

describe('Veltro core API', () => {
  const email = `demo-${Date.now()}@veltro.local`;
  let access = '';
  let refresh = '';
  let accountNumber = '';

  it('registers and creates account and wallet', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Demo Customer', email, phone: `080${String(Date.now()).slice(-8)}`,
      password: 'Password123',
    });
    expect(res.status).toBe(201);
    access = res.body.data.accessToken;
    refresh = res.body.data.refreshToken;
    const account = await request(app).get('/api/v1/accounts/me')
      .set('Authorization', `Bearer ${access}`);
    expect(account.status).toBe(200);
    accountNumber = account.body.data.accountNumber;
  });

  it('rejects duplicate registration', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Duplicate', email, phone: '08099999999', password: 'Password123',
    });
    expect(res.status).toBe(409);
  });

  it('creates a PIN and performs duplicate-safe demo deposit', async () => {
    const pin = await request(app).post('/api/v1/auth/set-pin')
      .set('Authorization', `Bearer ${access}`).send({ pin: '1234' });
    expect(pin.status).toBe(201);

    const first = await request(app).post('/api/v1/deposits/demo')
      .set('Authorization', `Bearer ${access}`)
      .set('Idempotency-Key', 'deposit-test-key')
      .send({ amount: 1000 });
    expect(first.status).toBe(201);
    const duplicate = await request(app).post('/api/v1/deposits/demo')
      .set('Authorization', `Bearer ${access}`)
      .set('Idempotency-Key', 'deposit-test-key')
      .send({ amount: 1000 });
    expect(duplicate.status).toBe(201);
    expect(duplicate.body.data.reference).toBe(first.body.data.reference);
  });

  it('withdraws, rejects insufficient funds, and blocks invalid PIN', async () => {
    const wallet = await request(app).get('/api/v1/wallet')
      .set('Authorization', `Bearer ${access}`);
    expect(wallet.body.data.availableBalance).toBe(1000);

    const invalid = await request(app).post('/api/v1/withdrawals/demo')
      .set('Authorization', `Bearer ${access}`)
      .set('Idempotency-Key', 'bad-pin-key')
      .send({ amount: 10, pin: '9999' });
    expect(invalid.status).toBe(403);

    const insufficient = await request(app).post('/api/v1/withdrawals/demo')
      .set('Authorization', `Bearer ${access}`)
      .set('Idempotency-Key', 'insufficient-key')
      .send({ amount: 2000, pin: '1234' });
    expect(insufficient.status).toBe(400);
  });

  it('refreshes and denies public admin routes', async () => {
    const refreshRes = await request(app).post('/api/v1/auth/refresh').send({ refreshToken: refresh });
    expect(refreshRes.status).toBe(200);
    const admin = await request(app).get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${access}`);
    expect(admin.status).toBe(403);
  });
});
