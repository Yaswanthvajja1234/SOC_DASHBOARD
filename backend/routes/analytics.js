const express = require('express');
const Alert = require('../models/Alert');
const Incident = require('../models/Incident');

const router = express.Router();

// GET /api/analytics/overview
router.get('/overview', async (req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const [
      criticalCount, openIncidents, resolvedToday,
      attacksLast24h, alertsByType, severityBreakdown
    ] = await Promise.all([
      Alert.countDocuments({ severity: 'CRITICAL', status: { $ne: 'RESOLVED' } }),
      Incident.countDocuments({ status: { $in: ['NEW', 'INVESTIGATING', 'CONTAINED'] } }),
      Alert.countDocuments({ status: 'RESOLVED', resolvedAt: { $gte: today } }),
      Alert.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 24*60*60*1000) } } },
        { $group: { _id: { $hour: '$createdAt' }, count: { $sum: 1 } } },
        { $sort: { '_id': 1 } }
      ]),
      Alert.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } }, { $limit: 6 }
      ]),
      Alert.aggregate([
        { $group: { _id: '$severity', count: { $sum: 1 } } }
      ])
    ]);

    res.json({ criticalCount, openIncidents, resolvedToday, attacksLast24h, alertsByType, severityBreakdown });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/analytics/weekly
router.get('/weekly', async (req, res) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const data = await Alert.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: {
        _id: { day: { $dayOfWeek: '$createdAt' }, severity: '$severity' },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.day': 1 } }
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/analytics/mttd-mttr
router.get('/mttd-mttr', async (req, res) => {
  try {
    const resolved = await Alert.find({
      status: 'RESOLVED',
      resolvedAt: { $exists: true },
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    }).select('createdAt resolvedAt');

    const times = resolved.map(a => (a.resolvedAt - a.createdAt) / 60000);
    const mttr = times.length ? (times.reduce((s, t) => s + t, 0) / times.length).toFixed(1) : 0;

    res.json({ mttr, sampleSize: times.length });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
