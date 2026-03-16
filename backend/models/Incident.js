const mongoose = require('mongoose');

const timelineEventSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  action: String,
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  note: String,
});

const incidentSchema = new mongoose.Schema({
  incidentId: { type: String, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  severity: { type: String, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], required: true },
  status: { type: String, enum: ['NEW', 'INVESTIGATING', 'CONTAINED', 'RESOLVED', 'CLOSED'], default: 'NEW' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  relatedAlerts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Alert' }],
  affectedAssets: [String],
  attackVector: String,
  timeline: [timelineEventSchema],
  resolution: String,
  resolvedAt: Date,
}, { timestamps: true });

// Auto-generate incident ID
incidentSchema.pre('save', async function (next) {
  if (!this.incidentId) {
    const count = await mongoose.model('Incident').countDocuments();
    const year = new Date().getFullYear();
    this.incidentId = `INC-${year}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Incident', incidentSchema);
