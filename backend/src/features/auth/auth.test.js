process.env.NODE_ENV = 'test';

const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createApp } = require('../../app');
const { connectDatabase, disconnectDatabase } = require('../../config/db');
const { env } = require('../../config/env');
const User = require('../../models/User');

const app = createApp();

async function createTestUser({
  name = 'Test User',
  email = 'user@example.com',
  password = 'Password123!',
  role = 'customer',
  isActive = true,
} = {}) {
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  return User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    isActive,
    sessionVersion: 0,
  });
}

describe('M01 Authentication & User Administration API', () => {
  beforeAll(async () => {
    await connectDatabase(env.mongodbUri);
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await disconnectDatabase();
  });

  describe('GET /api/v1/health', () => {
    it('returns ok status', async () => {
      const res = await request(app).get('/api/v1/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('ok');
    });
  });

  describe('POST /api/v1/auth/register', () => {
    it('registers a new customer, hashes password, and omits passwordHash', async () => {
      // Arrange
      const payload = {
        name: 'Amaya Perera',
        email: 'Amaya@Example.com',
        password: 'Password123!',
      };

      // Act
      const res = await request(app).post('/api/v1/auth/register').send(payload);

      // Assert
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toMatchObject({
        name: 'Amaya Perera',
        email: 'amaya@example.com',
        role: 'customer',
        isActive: true,
      });
      expect(res.body.data.user.passwordHash).toBeUndefined();

      const stored = await User.findOne({ email: 'amaya@example.com' }).select('+passwordHash');
      expect(stored).not.toBeNull();
      expect(stored.passwordHash).not.toBe('Password123!');
      expect(await bcrypt.compare('Password123!', stored.passwordHash)).toBe(true);
    });

    it('rejects duplicate email registration with 409', async () => {
      await createTestUser({ email: 'duplicate@example.com' });

      const res = await request(app).post('/api/v1/auth/register').send({
        name: 'Another Person',
        email: 'DUPLICATE@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('EMAIL_EXISTS');
    });

    it('rejects invalid email, short password, missing fields, and role escalation', async () => {
      const res = await request(app).post('/api/v1/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
        role: 'admin',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(Array.isArray(res.body.error.details)).toBe(true);
    });
  });

  describe('POST /api/v1/auth/login & session security', () => {
    it('logs in active user with valid credentials and returns JWT', async () => {
      await createTestUser({
        name: 'Kavindi Silva',
        email: 'kavindi@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'kavindi@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeTruthy();
      expect(res.body.data.user.email).toBe('kavindi@example.com');
      expect(res.body.data.user.passwordHash).toBeUndefined();
      expect(res.headers['set-cookie']).toBeDefined();
    });

    it('rejects wrong password with 401', async () => {
      await createTestUser({ email: 'kavindi@example.com', password: 'Password123!' });

      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'kavindi@example.com',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('blocks deactivated accounts from logging in with 403', async () => {
      await createTestUser({
        email: 'disabled@example.com',
        password: 'Password123!',
        isActive: false,
      });

      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'disabled@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('ACCOUNT_DEACTIVATED');
    });

    it('rejects missing, invalid, and expired tokens on protected routes', async () => {
      const noTokenRes = await request(app).get('/api/v1/auth/me');
      expect(noTokenRes.status).toBe(401);

      const badTokenRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer not-a-valid-jwt');
      expect(badTokenRes.status).toBe(401);
      expect(badTokenRes.body.error.code).toBe('INVALID_TOKEN');

      const expiredToken = jwt.sign(
        { sub: '65f000000000000000000001', role: 'customer', sv: 0 },
        env.jwtSecret,
        { expiresIn: -10 }
      );
      const expiredRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);
      expect(expiredRes.status).toBe(401);
      expect(expiredRes.body.error.code).toBe('INVALID_TOKEN');
    });

    it('invalidates previous tokens on logout via sessionVersion', async () => {
      await createTestUser({ email: 'session@example.com', password: 'Password123!' });
      const loginRes = await request(app).post('/api/v1/auth/login').send({
        email: 'session@example.com',
        password: 'Password123!',
      });
      const { token } = loginRes.body.data;

      const meBefore = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meBefore.status).toBe(200);

      const logoutRes = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${token}`);
      expect(logoutRes.status).toBe(200);

      const meAfter = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meAfter.status).toBe(401);
      expect(meAfter.body.error.code).toBe('SESSION_REVOKED');
    });
  });

  describe('Profile & Role Authorization (/api/v1/users)', () => {
    it('allows customer to update own name but blocks role modification', async () => {
      await createTestUser({ email: 'me@example.com', password: 'Password123!' });
      const loginRes = await request(app).post('/api/v1/auth/login').send({
        email: 'me@example.com',
        password: 'Password123!',
      });
      const { token } = loginRes.body.data;

      const updateRes = await request(app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Name' });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.user.name).toBe('Updated Name');

      const escalateRes = await request(app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Hacker', role: 'admin' });

      expect(escalateRes.status).toBe(400);
      expect(escalateRes.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('rejects customer attempts to access admin user management endpoints', async () => {
      const customer = await createTestUser({
        email: 'cust@example.com',
        password: 'Password123!',
        role: 'customer',
      });
      const loginRes = await request(app).post('/api/v1/auth/login').send({
        email: 'cust@example.com',
        password: 'Password123!',
      });
      const { token } = loginRes.body.data;

      const listRes = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${token}`);
      expect(listRes.status).toBe(403);
      expect(listRes.body.error.code).toBe('FORBIDDEN');

      const deleteRes = await request(app)
        .delete(`/api/v1/users/${customer._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(deleteRes.status).toBe(403);
    });

    it('allows admin to list, view, update, and deactivate users while blocking self-deactivation', async () => {
      const admin = await createTestUser({
        name: 'Admin One',
        email: 'admin@velora.lk',
        password: 'Password123!',
        role: 'admin',
      });
      const customer = await createTestUser({
        name: 'Kasun Perera',
        email: 'kasun@example.com',
        password: 'Password123!',
        role: 'customer',
      });

      const adminLogin = await request(app).post('/api/v1/auth/login').send({
        email: 'admin@velora.lk',
        password: 'Password123!',
      });
      const adminToken = adminLogin.body.data.token;

      const customerLogin = await request(app).post('/api/v1/auth/login').send({
        email: 'kasun@example.com',
        password: 'Password123!',
      });
      const customerToken = customerLogin.body.data.token;

      // List users
      const listRes = await request(app)
        .get('/api/v1/users?q=kasun')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.total).toBe(1);
      expect(listRes.body.data.items[0].email).toBe('kasun@example.com');

      // View user
      const getRes = await request(app)
        .get(`/api/v1/users/${customer._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.data.user.passwordHash).toBeUndefined();

      // Update user
      const patchRes = await request(app)
        .patch(`/api/v1/users/${customer._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Kasun Jayawardena' });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.user.name).toBe('Kasun Jayawardena');

      // Deactivate customer
      const deactivateRes = await request(app)
        .delete(`/api/v1/users/${customer._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deactivateRes.status).toBe(200);
      expect(deactivateRes.body.data.user.isActive).toBe(false);

      // Existing customer token is immediately blocked
      const deactivatedMeRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${customerToken}`);
      expect(deactivatedMeRes.status).toBe(403);
      expect(deactivatedMeRes.body.error.code).toBe('ACCOUNT_DEACTIVATED');

      // Prevent admin self-deactivation
      const selfDeactivateRes = await request(app)
        .delete(`/api/v1/users/${admin._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(selfDeactivateRes.status).toBe(409);
      expect(selfDeactivateRes.body.error.code).toBe('SELF_MODIFICATION_DENIED');
    });
  });
});
