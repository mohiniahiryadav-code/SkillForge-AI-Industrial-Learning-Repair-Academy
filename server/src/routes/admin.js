const express = require('express');
const User = require('../models/User');
const Course = require('../models/Course');
const Video = require('../models/Video');
const Machine = require('../models/Machine');
const TrainingSession = require('../models/TrainingSession');
const AssessmentAttempt = require('../models/AssessmentAttempt');
const LearningProgress = require('../models/LearningProgress');
const RepairProcedure = require('../models/RepairProcedure');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/analytics', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const [
      totalLearners,
      activeLearners,
      totalCourses,
      totalVideos,
      totalSessions,
      progressList,
      attempts,
      topVideos,
      categoryCounts,
      learners,
    ] = await Promise.all([
      User.countDocuments({ role: 'learner' }),
      User.countDocuments({ role: 'learner', isActive: true }),
      Course.countDocuments({ approved: true }),
      Video.countDocuments({ approved: true }),
      TrainingSession.countDocuments({}),
      LearningProgress.find({}).populate('course', 'title'),
      AssessmentAttempt.find({}),
      Video.find({ approved: true }).sort({ views: -1 }).limit(5).select('title views machineCategory dataBankCategory'),
      Machine.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      User.find({ role: 'learner' }).select('name email profile enrolledCourses createdAt').limit(20),
    ]);

    const avgCompletion =
      progressList.length > 0
        ? Math.round(progressList.reduce((acc, p) => acc + p.progressPercentage, 0) / progressList.length)
        : 0;

    const avgAssessmentScore =
      attempts.length > 0
        ? Math.round(attempts.reduce((acc, a) => acc + a.score, 0) / attempts.length)
        : 0;

    // Group learner progress summary
    const progressByLearner = {};
    for (const p of progressList) {
      const k = String(p.learner);
      if (!progressByLearner[k]) progressByLearner[k] = [];
      progressByLearner[k].push(p.progressPercentage);
    }

    const learnerTable = learners.map((l) => {
      const arr = progressByLearner[String(l._id)] || [];
      const avg = arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
      return {
        _id: l._id,
        name: l.name,
        email: l.email,
        field: l.profile?.industrialField || 'General',
        level: l.profile?.experienceLevel || 'Beginner',
        enrolledCount: l.enrolledCourses?.length || 0,
        avgProgress: avg,
      };
    });

    res.json({
      kpis: {
        totalLearners,
        activeLearners,
        totalCourses,
        totalVideos,
        totalSessions,
        avgCompletion,
        avgAssessmentScore,
      },
      topVideos,
      categoryDistribution: categoryCounts.map((c) => ({ category: c._id, count: c.count })),
      learnerTable,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load analytics', error: err.message });
  }
});

router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find({}).select('-passwordHash').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load users', error: err.message });
  }
});

router.patch('/users/:id/role', protect, authorize('admin'), async (req, res) => {
  try {
    const { role } = req.body;
    if (!['learner', 'trainer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role.' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-passwordHash');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update role', error: err.message });
  }
});

router.patch('/users/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(req.body.isActive) },
      { new: true }
    ).select('-passwordHash');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status', error: err.message });
  }
});

router.get('/procedures', protect, async (req, res) => {
  try {
    const procedures = await RepairProcedure.find({ approved: true })
      .populate('machineReference', 'name slug category')
      .sort({ createdAt: -1 });
    res.json({ procedures });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load repair procedures', error: err.message });
  }
});

router.post('/procedures', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const procedure = await RepairProcedure.create({
      ...req.body,
      createdBy: req.user._id,
      approved: true,
    });
    res.status(201).json({ procedure });
  } catch (err) {
    res.status(400).json({ message: 'Failed to create repair procedure', error: err.message });
  }
});

module.exports = router;
