const request = require('supertest');
const app = require('../src/app');

exports.registerUser = async (overrides = {}) => {
  const body = { name: 'Test User', email: `u${Math.random().toString(36).slice(2)}@test.dev`, password: 'password123', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  return { token: res.body.token, user: res.body.user, body };
};

exports.authed = (token) => ({ Authorization: `Bearer ${token}` });
