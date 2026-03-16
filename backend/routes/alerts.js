const express = require('express');
const Alert = require('../models/Alert');
const { authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/alerts — list with filters
router.get('/', async (req, res) => {
  try {
    const { severity, status, page = 1, limit = 50 } = req.query;
    const query = {};
    if (severity) query.severity = severity;
    if (status) query.status = status;

    const alerts = await Alert.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('assignedTo', 'username email');

    const total = await Alert.countDocuments(query);
    res.json({ alerts, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/alerts/summary — counts by severity/status
router.get('/summary', async (req, res) => {
  try {
    const [bySeverity, byStatus] = await Promise.all([
      Alert.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
      Alert.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);
    res.json({ bySeverity, byStatus });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/alerts/:id
router.get('/:id', async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id).populate('assignedTo resolvedBy', 'username email');
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    res.json(alert);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/alerts — create new alert
router.post('/', async (req, res) => {
  try {
    const alert = new Alert(req.body);
    await alert.save();
    req.io.to('soc-room').emit('new-alert', alert);
    res.status(201).json(alert);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/alerts/:id — update status, assign
router.patch('/:id', async (req, res) => {
  try {
    const allowed = ['status', 'assignedTo', 'tags', 'description'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    if (updates.status === 'RESOLVED') {
      updates.resolvedAt = new Date();
      updates.resolvedBy = req.user.id;
    }

    const alert = await Alert.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!alert) return res.status(404).json({ error: 'Alert not found' });

    req.io.to('soc-room').emit('alert-updated', alert);
    res.json(alert);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/alerts/:id — admin only
router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    await Alert.findByIdAndDelete(req.params.id);
    res.json({ message: 'Alert deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
