const express = require('express');
const Incident = require('../models/Incident');

const router = express.Router();

// GET /api/incidents
router.get('/', async (req, res) => {
  try {
    const { status, severity } = req.query;
    const query = {};
    if (status) query.status = status;
    if (severity) query.severity = severity;
    const incidents = await Incident.find(query)
      .sort({ createdAt: -1 })
      .populate('assignedTo', 'username email')
      .populate('relatedAlerts', 'type severity sourceIP');
    res.json(incidents);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/incidents/:id
router.get('/:id', async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('assignedTo', 'username email')
      .populate('relatedAlerts');
    if (!incident) return res.status(404).json({ error: 'Incident not found' });
    res.json(incident);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/incidents
router.post('/', async (req, res) => {
  try {
    const incident = new Incident(req.body);
    incident.timeline.push({ action: 'Incident created', performedBy: req.user.id });
    await incident.save();
    req.io.to('soc-room').emit('new-incident', incident);
    res.status(201).json(incident);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/incidents/:id
router.patch('/:id', async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    const allowed = ['title', 'description', 'severity', 'status', 'assignedTo', 'affectedAssets', 'resolution'];
    allowed.forEach(f => { if (req.body[f] !== undefined) incident[f] = req.body[f]; });

    if (req.body.note) {
      incident.timeline.push({ action: req.body.note, performedBy: req.user.id });
    }
    if (req.body.status === 'RESOLVED') incident.resolvedAt = new Date();

    await incident.save();
    req.io.to('soc-room').emit('incident-updated', incident);
    res.json(incident);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/incidents/:id
router.delete('/:id', async (req, res) => {
  try {
    await Incident.findByIdAndDelete(req.params.id);
    res.json({ message: 'Incident deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
