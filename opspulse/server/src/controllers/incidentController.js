const Incident = require('../models/Incident');
const Service = require('../models/Service');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const populate = (q) =>
  q.populate('service', 'name environment').populate('reporter', 'name').populate('updates.author', 'name');

exports.list = asyncHandler(async (req, res) => {
  const { status, severity, service, q, page, limit } = req.validatedQuery;
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (service) filter.service = service;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i'); // escaped: user input never becomes a regex
    filter.$or = [{ title: rx }, { description: rx }];
  }

  const [items, total] = await Promise.all([
    populate(Incident.find(filter).select('-updates').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)),
    Incident.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, meta: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
});

exports.get = asyncHandler(async (req, res) => {
  const incident = await populate(Incident.findById(req.params.id));
  if (!incident) throw new ApiError(404, 'Incident not found');
  res.json({ success: true, data: incident });
});

exports.create = asyncHandler(async (req, res) => {
  if (!(await Service.exists({ _id: req.body.service }))) throw new ApiError(404, 'Service not found');
  const incident = await Incident.create({ ...req.body, reporter: req.user._id });
  res.status(201).json({ success: true, data: await populate(Incident.findById(incident._id)) });
});

exports.update = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new ApiError(404, 'Incident not found');
  if (req.body.service && !(await Service.exists({ _id: req.body.service }))) throw new ApiError(404, 'Service not found');
  incident.set(req.body);
  await incident.save();
  res.json({ success: true, data: await populate(Incident.findById(incident._id)) });
});

// Add a timeline note, optionally moving the incident to a new status.
exports.addUpdate = asyncHandler(async (req, res) => {
  const { message, status } = req.body;
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new ApiError(404, 'Incident not found');

  const entry = { message, author: req.user._id };
  if (status && status !== incident.status) {
    if (!Incident.TRANSITIONS[incident.status].includes(status)) {
      throw new ApiError(409, `Cannot move incident from "${incident.status}" to "${status}"`);
    }
    entry.statusChange = { from: incident.status, to: status };
    incident.status = status;
    incident.resolvedAt = status === 'resolved' ? new Date() : null;
  }
  incident.updates.push(entry);
  await incident.save();
  res.status(201).json({ success: true, data: await populate(Incident.findById(incident._id)) });
});

exports.remove = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new ApiError(404, 'Incident not found');
  if (String(incident.reporter) !== String(req.user._id)) throw new ApiError(403, 'Only the reporter can delete this incident');
  await incident.deleteOne();
  res.json({ success: true, message: 'Incident deleted' });
});
