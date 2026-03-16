const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  level: { type: String, enum: ['INFO', 'WARN', 'ERROR', 'DEBUG'], default: 'INFO' },
  source: { type: String, enum: ['AUTH', 'FIREWALL', 'IDS', 'ENDPOINT', 'SYSLOG', 'APP'], required: true },
  host: { type: String, required: true },
  message: { type: String, required: true },
  rawData: { type: String },
  ip: String,
  user: String,
  eventId: String,
}, { timestamps: false });

logSchema.index({ timestamp: -1 });
logSchema.index({ source: 1, level: 1 });

// Auto-expire logs after 90 days
logSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 });

module.exports = mongoose.model('Log', logSchema);
