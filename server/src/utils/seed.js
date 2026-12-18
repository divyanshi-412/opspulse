// Demo data: node src/utils/seed.js   (login: demo@opspulse.dev / password123)
const env = require('../config/env');
const connectDB = require('../config/db');
const User = require('../models/User');
const Service = require('../models/Service');
const Incident = require('../models/Incident');

(async () => {
  await connectDB(env.mongoUri);
  await Promise.all([User.deleteMany(), Service.deleteMany(), Incident.deleteMany()]);
  const user = await User.create({ name: 'Demo User', email: 'demo@opspulse.dev', password: 'password123' });
  const [api, db, web] = await Service.create([
    { name: 'payments-api', environment: 'production', description: 'Handles card payments', owner: user._id },
    { name: 'postgres-primary', environment: 'production', description: 'Primary database', owner: user._id },
    { name: 'web-frontend', environment: 'staging', description: 'Customer web app', owner: user._id },
  ]);
  const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);
  const mk = (data, h) => Incident.create({ ...data, reporter: user._id, createdAt: hoursAgo(h) });
  await mk({ title: 'High latency on checkout', description: 'p95 > 4s since the 14:00 deploy', severity: 'critical', service: api._id, status: 'investigating', updates: [{ message: 'Rolling back release 2.4.1', author: user._id, statusChange: { from: 'open', to: 'investigating' } }] }, 3);
  await mk({ title: 'Replica lag above threshold', severity: 'high', service: db._id }, 6);
  await mk({ title: 'Broken image CDN links', severity: 'low', service: web._id }, 30);
  await mk({ title: 'Memory leak in worker', severity: 'medium', service: api._id, status: 'resolved', resolvedAt: hoursAgo(40) }, 48);
  console.log('Seeded. Login: demo@opspulse.dev / password123');
  process.exit(0);
})();
