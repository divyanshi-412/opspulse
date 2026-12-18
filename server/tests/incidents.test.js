const request = require('supertest');
const db = require('./setup');
const app = require('../src/app');
const { registerUser, authed } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

async function setup() {
  const { token } = await registerUser();
  const svc = await request(app).post('/api/services').set(authed(token)).send({ name: 'api-gateway' });
  return { token, serviceId: svc.body.data._id };
}
const create = (token, serviceId, extra = {}) =>
  request(app).post('/api/incidents').set(authed(token)).send({ title: 'Disk full', severity: 'high', service: serviceId, ...extra });

describe('Incidents', () => {
  it('creates an incident with defaults', async () => {
    const { token, serviceId } = await setup();
    const res = await create(token, serviceId);
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('open');
    expect(res.body.data.service.name).toBe('api-gateway');
  });

  it('validates payload and unknown service', async () => {
    const { token, serviceId } = await setup();
    expect((await create(token, serviceId, { title: 'x' })).status).toBe(400);
    expect((await create(token, serviceId, { severity: 'urgent' })).status).toBe(400);
    expect((await create(token, '64b7f0c2a1b2c3d4e5f60718')).status).toBe(404);
  });

  it('returns 400 for a malformed id and 404 for a missing one', async () => {
    const { token } = await setup();
    expect((await request(app).get('/api/incidents/not-an-id').set(authed(token))).status).toBe(400);
    expect((await request(app).get('/api/incidents/64b7f0c2a1b2c3d4e5f60718').set(authed(token))).status).toBe(404);
  });

  it('filters, searches and paginates', async () => {
    const { token, serviceId } = await setup();
    await create(token, serviceId, { title: 'Disk full', severity: 'high' });
    await create(token, serviceId, { title: 'Slow login', severity: 'low' });
    await create(token, serviceId, { title: 'Cert expiring', severity: 'low' });
    const bySev = await request(app).get('/api/incidents?severity=low').set(authed(token));
    expect(bySev.body.meta.total).toBe(2);
    const search = await request(app).get('/api/incidents?q=disk').set(authed(token));
    expect(search.body.data).toHaveLength(1);
    const page = await request(app).get('/api/incidents?limit=2&page=2').set(authed(token));
    expect(page.body.data).toHaveLength(1);
    expect(page.body.meta.pages).toBe(2);
    // regex metacharacters in search are treated literally, not as a pattern
    expect((await request(app).get('/api/incidents?q=.*').set(authed(token))).body.data).toHaveLength(0);
  });

  it('follows the status workflow and sets resolvedAt', async () => {
    const { token, serviceId } = await setup();
    const { body } = await create(token, serviceId);
    const id = body.data._id;
    const inv = await request(app).post(`/api/incidents/${id}/updates`).set(authed(token)).send({ message: 'Looking', status: 'investigating' });
    expect(inv.body.data.status).toBe('investigating');
    expect(inv.body.data.updates[0].statusChange).toMatchObject({ from: 'open', to: 'investigating' });
    const res = await request(app).post(`/api/incidents/${id}/updates`).set(authed(token)).send({ message: 'Fixed', status: 'resolved' });
    expect(res.body.data.resolvedAt).toBeTruthy();
    const reopen = await request(app).post(`/api/incidents/${id}/updates`).set(authed(token)).send({ message: 'Back', status: 'open' });
    expect(reopen.body.data.resolvedAt).toBeNull();
  });

  it('blocks invalid transitions with 409', async () => {
    const { token, serviceId } = await setup();
    const { body } = await create(token, serviceId);
    const id = body.data._id;
    await request(app).post(`/api/incidents/${id}/updates`).set(authed(token)).send({ message: 'done', status: 'resolved' });
    const res = await request(app).post(`/api/incidents/${id}/updates`).set(authed(token)).send({ message: 'x', status: 'investigating' });
    expect(res.status).toBe(409);
  });

  it('only the reporter can delete', async () => {
    const { token, serviceId } = await setup();
    const other = await registerUser();
    const { body } = await create(token, serviceId);
    expect((await request(app).delete(`/api/incidents/${body.data._id}`).set(authed(other.token))).status).toBe(403);
    expect((await request(app).delete(`/api/incidents/${body.data._id}`).set(authed(token))).status).toBe(200);
  });

  it('blocks deleting a service that has open incidents', async () => {
    const { token, serviceId } = await setup();
    await create(token, serviceId);
    expect((await request(app).delete(`/api/services/${serviceId}`).set(authed(token))).status).toBe(409);
  });

  it('computes dashboard stats', async () => {
    const { token, serviceId } = await setup();
    const a = await create(token, serviceId, { severity: 'critical' });
    await create(token, serviceId, { severity: 'low' });
    await request(app).post(`/api/incidents/${a.body.data._id}/updates`).set(authed(token)).send({ message: 'ok', status: 'resolved' });
    const res = await request(app).get('/api/stats').set(authed(token));
    expect(res.body.data.status).toMatchObject({ open: 1, resolved: 1 });
    expect(res.body.data.activeIncidents).toBe(1);
    expect(res.body.data.activeBySeverity.low).toBe(1);
    expect(res.body.data.mttrMinutes).not.toBeNull();
    expect(res.body.data.topServices[0]).toMatchObject({ name: 'api-gateway', count: 1 });
  });
});
