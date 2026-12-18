const express = require('express');
const Machine = require('../models/Machine');
const Video = require('../models/Video');
const RepairProcedure = require('../models/RepairProcedure');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/categories', async (req, res) => {
  try {
    const counts = await Machine.aggregate([
      { $match: { approved: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));
    const categories = Machine.MACHINE_CATEGORIES.map((name) => ({
      name,
      count: countMap[name] || 0,
    }));
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load categories', error: err.message });
  }
});

router.get('/search', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const category = req.query.category || '';

    if (!q && !category) {
      const machines = await Machine.find({ approved: true }).sort({ name: 1 });
      return res.json({ query: q, machines, matchedFaults: [], relatedVideos: [], relatedProcedures: [] });
    }

    const filter = { approved: true };
    if (category) filter.category = category;

    let machines = [];
    if (q) {
      const tokens = q
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length > 2);
      const regexList = tokens.length > 0 ? tokens.map((t) => new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')) : [new RegExp(q, 'i')];

      machines = await Machine.find({
        ...filter,
        $or: [
          { name: { $in: regexList } },
          { category: { $in: regexList } },
          { description: { $in: regexList } },
          { keywords: { $in: regexList } },
          { 'components.name': { $in: regexList } },
          { 'commonFaults.faultCode': { $in: regexList } },
          { 'commonFaults.title': { $in: regexList } },
          { 'commonFaults.symptoms': { $in: regexList } },
          { 'commonFaults.possibleCauses': { $in: regexList } },
        ],
      });
    } else {
      machines = await Machine.find(filter);
    }

    // Extract directly matching faults for diagnostic search experience (e.g., "Conveyor belt is not moving")
    const matchedFaults = [];
    const qLower = q.toLowerCase();
    const qTokens = qLower.split(/\s+/).filter((t) => t.length > 2);

    for (const m of machines) {
      for (const f of m.commonFaults || []) {
        const faultBlob = [f.faultCode, f.title, ...(f.symptoms || []), ...(f.possibleCauses || [])]
          .join(' ')
          .toLowerCase();
        const score = qTokens.reduce((acc, t) => (faultBlob.includes(t) ? acc + 1 : acc), 0);
        if (score > 0 || !q) {
          matchedFaults.push({
            machineId: m._id,
            machineName: m.name,
            machineSlug: m.slug,
            machineCategory: m.category,
            safetyRequirements: m.safetyRequirements,
            components: m.components,
            fault: f,
            relevanceScore: score,
          });
        }
      }
    }
    matchedFaults.sort((a, b) => b.relevanceScore - a.relevanceScore);

    const machineIds = machines.map((m) => m._id);
    const [relatedVideos, relatedProcedures] = await Promise.all([
      Video.find({
        approved: true,
        $or: [
          { machineReference: { $in: machineIds } },
          ...(q ? [{ title: new RegExp(qTokens[0] || q, 'i') }, { tags: { $in: qTokens } }] : []),
        ],
      }).limit(6),
      RepairProcedure.find({
        approved: true,
        $or: [
          { machineReference: { $in: machineIds } },
          ...(q ? [{ title: new RegExp(qTokens[0] || q, 'i') }] : []),
        ],
      }).limit(6),
    ]);

    res.json({
      query: q,
      machines,
      matchedFaults: matchedFaults.slice(0, 8),
      relatedVideos,
      relatedProcedures,
    });
  } catch (err) {
    res.status(500).json({ message: 'Knowledge Bank search failed', error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { category, interactiveType } = req.query;
    const filter = { approved: true };
    if (category) filter.category = category;
    if (interactiveType) filter.interactiveType = interactiveType;
    const machines = await Machine.find(filter).sort({ name: 1 });
    res.json({ machines });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load machines', error: err.message });
  }
});

router.get('/:idOrSlug', async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };
    const machine = await Machine.findOne(query);
    if (!machine) {
      return res.status(404).json({ message: 'Machine record not found.' });
    }

    const [relatedVideos, relatedProcedures] = await Promise.all([
      Video.find({ approved: true, machineReference: machine._id }),
      RepairProcedure.find({ approved: true, machineReference: machine._id }),
    ]);

    res.json({ machine, relatedVideos, relatedProcedures });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load machine details', error: err.message });
  }
});

router.post('/', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const data = req.body;
    if (!data.slug && data.name) {
      data.slug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
    const machine = await Machine.create(data);
    res.status(201).json({ machine });
  } catch (err) {
    res.status(400).json({ message: 'Failed to create machine record', error: err.message });
  }
});

router.put('/:id', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const machine = await Machine.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!machine) return res.status(404).json({ message: 'Machine not found.' });
    res.json({ machine });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update machine', error: err.message });
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const machine = await Machine.findByIdAndDelete(req.params.id);
    if (!machine) return res.status(404).json({ message: 'Machine not found.' });
    res.json({ message: 'Machine deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete machine', error: err.message });
  }
});

module.exports = router;
