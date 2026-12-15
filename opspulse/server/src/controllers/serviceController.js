const Service = require('../models/Service');
const Incident = require('../models/Incident');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (_req, res) => {
  const services = await Service.find().sort({ name: 1 }).populate('owner', 'name');
  // Attach open-incident counts so the UI can show service health.
  const counts = await Incident.aggregate([
    { $match: { status: { $ne: 'resolved' } } },
    { $group: { _id: '$service', open: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.open]));
  const data = services.map((s) => ({ ...s.toJSON(), openIncidents: map.get(String(s._id)) || 0 }));
  res.json({ success: true, data });
});

exports.create = asyncHandler(async (req, res) => {
  const service = await Service.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ success: true, data: service });
});

exports.update = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!service) throw new ApiError(404, 'Service not found');
  res.json({ success: true, data: service });
});

exports.remove = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) throw new ApiError(404, 'Service not found');
  if (String(service.owner) !== String(req.user._id)) throw new ApiError(403, 'Only the owner can delete this service');
  if (await Incident.exists({ service: service._id, status: { $ne: 'resolved' } })) {
    throw new ApiError(409, 'Resolve open incidents before deleting this service');
  }
  await service.deleteOne();
  res.json({ success: true, message: 'Service deleted' });
});
