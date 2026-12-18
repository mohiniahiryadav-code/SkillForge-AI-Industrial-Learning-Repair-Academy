const express = require('express');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const LearningProgress = require('../models/LearningProgress');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { category, skillLevel, q } = req.query;
    const filter = { approved: true };
    if (category) filter.category = category;
    if (skillLevel) filter.skillLevel = skillLevel;
    if (q) {
      filter.$or = [
        { title: new RegExp(q, 'i') },
        { description: new RegExp(q, 'i') },
        { tags: new RegExp(q, 'i') },
      ];
    }

    const [courses, progressList] = await Promise.all([
      Course.find(filter).populate('lessons', 'title order durationSeconds isDemoMedia').sort({ createdAt: 1 }),
      LearningProgress.find({ learner: req.user._id }),
    ]);

    const progressMap = Object.fromEntries(progressList.map((p) => [String(p.course), p]));
    const enriched = courses.map((c) => ({
      ...c.toObject(),
      userProgress: progressMap[String(c._id)] || null,
    }));

    res.json({ courses: enriched });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load courses', error: err.message });
  }
});

router.get('/:idOrSlug', protect, async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };
    const course = await Course.findOne(query)
      .populate({ path: 'lessons', options: { sort: { order: 1 } } })
      .populate('machineReference', 'name slug category');

    if (!course) return res.status(404).json({ message: 'Course not found.' });

    const progress = await LearningProgress.findOne({
      learner: req.user._id,
      course: course._id,
    });

    res.json({ course, progress });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load course', error: err.message });
  }
});

router.post('/', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const { title, description, category, skillLevel, estimatedHours, learningObjectives, tags, machineReference } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description, and category are required.' });
    }
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString().slice(-4);

    const course = await Course.create({
      title,
      slug,
      description,
      category,
      skillLevel: skillLevel || 'Beginner',
      estimatedHours: Number(estimatedHours) || 2,
      learningObjectives: Array.isArray(learningObjectives) ? learningObjectives : [],
      tags: Array.isArray(tags) ? tags : [],
      machineReference: machineReference || undefined,
      instructor: req.user._id,
      instructorName: req.user.name,
      approved: req.user.role === 'admin' || req.user.role === 'trainer',
    });

    res.status(201).json({ course });
  } catch (err) {
    res.status(400).json({ message: 'Failed to create course', error: err.message });
  }
});

router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { enrolledCourses: course._id },
    });

    let progress = await LearningProgress.findOne({ learner: req.user._id, course: course._id });
    if (!progress) {
      progress = await LearningProgress.create({
        learner: req.user._id,
        course: course._id,
        completedLessons: [],
        progressPercentage: 0,
      });
    }

    res.json({ message: 'Enrolled successfully', progress });
  } catch (err) {
    res.status(500).json({ message: 'Enrollment failed', error: err.message });
  }
});

router.post('/:id/lessons', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });

    const { title, description, videoUrl, durationSeconds, learningObjectives, keyTakeaways, chapters } = req.body;
    const lesson = await Lesson.create({
      title,
      description,
      course: course._id,
      order: course.lessons.length + 1,
      videoUrl: videoUrl || 'demo://interactive-lesson',
      durationSeconds: Number(durationSeconds) || 180,
      learningObjectives: Array.isArray(learningObjectives) ? learningObjectives : [],
      keyTakeaways: Array.isArray(keyTakeaways) ? keyTakeaways : [],
      chapters: Array.isArray(chapters) ? chapters : [],
      isDemoMedia: !videoUrl || videoUrl.startsWith('demo://'),
    });

    course.lessons.push(lesson._id);
    await course.save();

    res.status(201).json({ lesson });
  } catch (err) {
    res.status(400).json({ message: 'Failed to add lesson', error: err.message });
  }
});

router.post('/:courseId/lessons/:lessonId/progress', protect, async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { completed, lastSecond } = req.body;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found.' });

    let progress = await LearningProgress.findOne({ learner: req.user._id, course: courseId });
    if (!progress) {
      progress = await LearningProgress.create({
        learner: req.user._id,
        course: courseId,
        completedLessons: [],
        progressPercentage: 0,
      });
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { enrolledCourses: courseId } });
    }

    if (typeof lastSecond === 'number') {
      progress.lessonTimestamps.set(lessonId, lastSecond);
    }

    if (completed === true && !progress.completedLessons.some((id) => String(id) === lessonId)) {
      progress.completedLessons.push(lessonId);
    } else if (completed === false) {
      progress.completedLessons = progress.completedLessons.filter((id) => String(id) !== lessonId);
    }

    const totalLessons = course.lessons.length || 1;
    progress.progressPercentage = Math.min(100, Math.round((progress.completedLessons.length / totalLessons) * 100));
    progress.lastAccessed = new Date();
    await progress.save();

    res.json({ progress });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update progress', error: err.message });
  }
});

module.exports = router;
