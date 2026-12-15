const Incident = require('../models/Incident');
const asyncHandler = require('../utils/asyncHandler');

const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));

exports.overview = asyncHandler(async (_req, res) => {
  const since = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);
  since.setHours(0, 0, 0, 0);

  const [byStatus, bySeverity, mttr, topServices, daily] = await Promise.all([
    Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Incident.aggregate([{ $match: { status: { $ne: 'resolved' } } }, { $group: { _id: '$severity', count: { $sum: 1 } } }]),
    Incident.aggregate([
      { $match: { status: 'resolved', resolvedAt: { $ne: null } } },
      { $group: { _id: null, avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } } } },
    ]),
    Incident.aggregate([
      { $match: { status: { $ne: 'resolved' } } },
      { $group: { _id: '$service', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'service' } },
      { $unwind: '$service' },
      { $project: { _id: 0, name: '$service.name', count: 1 } },
    ]),
    Incident.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const status = { open: 0, investigating: 0, resolved: 0, ...toMap(byStatus) };
  res.json({
    success: true,
    data: {
      status,
      activeIncidents: status.open + status.investigating,
      activeBySeverity: { low: 0, medium: 0, high: 0, critical: 0, ...toMap(bySeverity) },
      mttrMinutes: mttr[0] ? Math.round(mttr[0].avgMs / 60000) : null,
      topServices,
      last7Days: daily.map((d) => ({ date: d._id, count: d.count })),
    },
  });
});
