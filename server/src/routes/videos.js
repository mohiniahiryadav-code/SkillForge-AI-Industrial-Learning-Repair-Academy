const express = require('express');
const Video = require('../models/Video');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.get('/categories', (req, res) => {
  res.json({ categories: Video.DATA_BANK_CATEGORIES });
});

router.get('/', protect, async (req, res) => {
  try {
    const { dataBankCategory, machineCategory, skillLevel, sourceType, q, includeUnapproved } = req.query;
    const filter = {};
    if (!(includeUnapproved === 'true' && ['admin', 'trainer'].includes(req.user.role))) {
      filter.approved = true;
    }
    if (dataBankCategory) filter.dataBankCategory = dataBankCategory;
    if (machineCategory) filter.machineCategory = machineCategory;
    if (skillLevel) filter.skillLevel = skillLevel;
    if (sourceType) filter.sourceType = sourceType;
    if (q) {
      filter.$or = [
        { title: new RegExp(q, 'i') },
        { description: new RegExp(q, 'i') },
        { component: new RegExp(q, 'i') },
        { repairTopic: new RegExp(q, 'i') },
        { tags: new RegExp(q, 'i') },
      ];
    }

    const videos = await Video.find(filter)
      .populate('machineReference', 'name slug category')
      .sort({ createdAt: -1 });
    res.json({ videos });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load videos', error: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const video = await Video.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('machineReference', 'name slug category');
    if (!video) return res.status(404).json({ message: 'Video not found.' });

    // Record recently watched
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { recentlyWatched: { video: video._id } },
    });
    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        recentlyWatched: {
          $each: [{ video: video._id, title: video.title, watchedAt: new Date() }],
          $position: 0,
          $slice: 10,
        },
      },
    });

    res.json({ video });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch video', error: err.message });
  }
});

router.post(
  '/upload',
  protect,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const videoFile = req.files?.video?.[0];
      const thumbFile = req.files?.thumbnail?.[0];

      if (!videoFile && !req.body.videoUrl) {
        return res.status(400).json({ message: 'A video file upload is required.' });
      }

      const {
        title,
        description,
        dataBankCategory,
        machineCategory,
        machineReference,
        component,
        repairTopic,
        instructorName,
        durationSeconds,
        tags,
        skillLevel,
        safetyNotes,
        sourceType,
        chapters,
      } = req.body;

      if (!title || !description || !machineCategory) {
        return res.status(400).json({ message: 'Title, description, and machine category are required.' });
      }

      const parsedTags = typeof tags === 'string' ? tags.split(',').map((t) => t.trim()).filter(Boolean) : Array.isArray(tags) ? tags : [];
      let parsedChapters = [];
      if (typeof chapters === 'string' && chapters.trim()) {
        try {
          parsedChapters = JSON.parse(chapters);
        } catch {
          parsedChapters = [];
        }
      } else if (Array.isArray(chapters)) {
        parsedChapters = chapters;
      }

      const isTrainerOrAdmin = ['trainer', 'admin'].includes(req.user.role);
      const video = await Video.create({
        title: title.trim(),
        description: description.trim(),
        dataBankCategory: dataBankCategory || 'Repair Demonstrations',
        machineCategory,
        machineReference: machineReference || undefined,
        component: component || 'General Assembly',
        repairTopic: repairTopic || '',
        videoUrl: videoFile ? `/uploads/videos/${videoFile.filename}` : req.body.videoUrl,
        thumbnailUrl: thumbFile ? `/uploads/thumbnails/${thumbFile.filename}` : '',
        instructorName: instructorName || req.user.name,
        uploadedBy: req.user._id,
        durationSeconds: Number(durationSeconds) || 60,
        chapters: parsedChapters,
        tags: parsedTags,
        skillLevel: skillLevel || 'Beginner',
        safetyNotes: safetyNotes || 'Follow Lockout/Tagout (LOTO) and wear required PPE.',
        sourceType: sourceType === 'esp32_recording' ? 'esp32_recording' : 'upload',
        approved: isTrainerOrAdmin,
      });

      res.status(201).json({
        video,
        message: isTrainerOrAdmin
          ? 'Video published to the Industrial Video Data Bank.'
          : 'Video submitted and pending trainer/admin approval.',
      });
    } catch (err) {
      res.status(400).json({ message: 'Video upload failed', error: err.message });
    }
  }
);

router.patch('/:id/approve', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    const video = await Video.findByIdAndUpdate(
      req.params.id,
      { approved: req.body.approved !== false },
      { new: true }
    );
    if (!video) return res.status(404).json({ message: 'Video not found.' });
    res.json({ video });
  } catch (err) {
    res.status(500).json({ message: 'Approval update failed', error: err.message });
  }
});

router.delete('/:id', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    const video = await Video.findByIdAndDelete(req.params.id);
    if (!video) return res.status(404).json({ message: 'Video not found.' });
    res.json({ message: 'Video deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed', error: err.message });
  }
});

module.exports = router;
