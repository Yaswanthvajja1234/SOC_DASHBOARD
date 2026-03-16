const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  severity: { type: String, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], required: true },
  type: { type: String, required: true },
  sourceIP: { type: String, required: true },
  destination: { type: String, required: true },
  description: { type: String },
  status: { type: String, enum: ['NEW', 'INVESTIGATING', 'RESOLVED', 'FALSE_POSITIVE'], default: 'NEW' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tags: [String],
  rawLog: { type: String },
  mitreTactic: { type: String },
  mitreTechnique: { type: String },
  resolvedAt: { type: Date },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

alertSchema.index({ severity: 1, status: 1 });
alertSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Alert', alertSchema);
