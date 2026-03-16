const express = require('express');
const Log = require('../models/Log');

const router = express.Router();

// GET /api/logs — paginated logs with filters
router.get('/', async (req, res) => {
  try {
    const { source, level, host, limit = 100, page = 1 } = req.query;
    const query = {};
    if (source) query.source = source;
    if (level) query.level = level;
    if (host) query.host = new RegExp(host, 'i');

    const logs = await Log.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Log.countDocuments(query);
    res.json({ logs, total });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/logs/volume — log counts per hour for last 24h
router.get('/volume', async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const data = await Log.aggregate([
      { $match: { timestamp: { $gte: since } } },
      { $group: { _id: { $hour: '$timestamp' }, count: { $sum: 1 } } },
      { $sort: { '_id': 1 } }
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
