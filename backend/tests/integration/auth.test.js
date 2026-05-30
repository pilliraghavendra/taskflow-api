const request = require('supertest');
const { getApp } = require('../helpers/testApp');

describe('Authentication flow', () => {
  const app = getApp();

  it('registers a new user and organization', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'admin@test.com',
      password: 'password123',
      name: 'Test Admin',
      organizationName: 'Test Org',
      role: 'ADMIN',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
    expect(res.body.data.user.role).toBe('ADMIN');
  });

  it('logs in with valid credentials', async () => {
    await request(app).post('/api/auth/register').send({
      email: 'login@test.com',
      password: 'password123',
      name: 'Login User',
      organizationName: 'Login Org',
      role: 'MEMBER',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'login@test.com',
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
  });

  it('rejects invalid login credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'missing@test.com',
      password: 'wrong',
    });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('rotates refresh token', async () => {
    const register = await request(app).post('/api/auth/register').send({
      email: 'refresh@test.com',
      password: 'password123',
      name: 'Refresh User',
      organizationName: 'Refresh Org',
    });

    const oldRefresh = register.body.data.refreshToken;

    const res = await request(app).post('/api/auth/refresh').send({
      refreshToken: oldRefresh,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).not.toBe(oldRefresh);

    const reuse = await request(app).post('/api/auth/refresh').send({
      refreshToken: oldRefresh,
    });
    expect(reuse.status).toBe(401);
  });

  it('logs out and revokes refresh token', async () => {
    const register = await request(app).post('/api/auth/register').send({
      email: 'logout@test.com',
      password: 'password123',
      name: 'Logout User',
      organizationName: 'Logout Org',
    });

    const { accessToken, refreshToken } = register.body.data;

    const logout = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ refreshToken });

    expect(logout.status).toBe(200);

    const refresh = await request(app).post('/api/auth/refresh').send({
      refreshToken,
    });
    expect(refresh.status).toBe(401);
  });
});
