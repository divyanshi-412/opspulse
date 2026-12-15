const mongoose = require('mongoose');

const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['open', 'investigating', 'resolved'];

// Allowed status changes (a simple state machine).
const TRANSITIONS = {
  open: ['investigating', 'resolved'],
  investigating: ['open', 'resolved'],
  resolved: ['open'], // reopen
};

const updateSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    statusChange: { from: String, to: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    severity: { type: String, enum: SEVERITIES, default: 'medium' },
    status: { type: String, enum: STATUSES, default: 'open' },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updates: [updateSchema],
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ service: 1 });
incidentSchema.index({ title: 'text', description: 'text' });

incidentSchema.statics.SEVERITIES = SEVERITIES;
incidentSchema.statics.STATUSES = STATUSES;
incidentSchema.statics.TRANSITIONS = TRANSITIONS;

module.exports = mongoose.model('Incident', incidentSchema);
