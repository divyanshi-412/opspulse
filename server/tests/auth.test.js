const request = require('supertest');
const db = require('./setup');
const app = require('../src/app');
const { registerUser, authed } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

describe('Auth', () => {
  it('registers a user and never returns the password', async () => {
    const { body } = await registerUser({ email: 'a@test.dev' });
    const res = await request(app).post('/api/auth/login').send({ email: body.email, password: body.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  it('rejects duplicate email with 409', async () => {
    await registerUser({ email: 'dup@test.dev' });
    const res = await request(app).post('/api/auth/register').send({ name: 'X Y', email: 'dup@test.dev', password: 'password123' });
    expect(res.status).toBe(409);
  });

  it('validates input (400 with field details)', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('rejects wrong password with 401', async () => {
    const { body } = await registerUser();
    const res = await request(app).post('/api/auth/login').send({ email: body.email, password: 'wrongpass1' });
    expect(res.status).toBe(401);
  });

  it('protects routes without a token', async () => {
    expect((await request(app).get('/api/incidents')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer junk')).status).toBe(401);
  });

  it('returns the current user for a valid token', async () => {
    const { token, user } = await registerUser();
    const res = await request(app).get('/api/auth/me').set(authed(token));
    expect(res.body.user.email).toBe(user.email);
  });
});
