const express = require('express');
const { protect } = require('../middleware/auth');
const Course = require('../models/Course');
const LearningProgress = require('../models/LearningProgress');
const Video = require('../models/Video');
const Assessment = require('../models/Assessment');
const AssessmentAttempt = require('../models/AssessmentAttempt');
const RepairProcedure = require('../models/RepairProcedure');
const Camera = require('../models/Camera');
const Certificate = require('../models/Certificate');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const [
      progressRecords,
      allCourses,
      recentVideos,
      assessments,
      attempts,
      recentProcedures,
      cameras,
      certificatesCount,
    ] = await Promise.all([
      LearningProgress.find({ learner: userId })
        .sort({ lastAccessed: -1 })
        .populate({
          path: 'course',
          select: 'title slug category skillLevel thumbnailUrl estimatedHours lessons',
        }),
      Course.find({ approved: true })
        .select('title slug category skillLevel thumbnailUrl estimatedHours lessons instructorName')
        .limit(6),
      Video.find({ approved: true }).sort({ createdAt: -1 }).limit(4),
      Assessment.find({}).select('title category passingScore timeLimitMinutes questions course').limit(5),
      AssessmentAttempt.find({ learner: userId }).sort({ completedAt: -1 }),
      RepairProcedure.find({ approved: true }).sort({ createdAt: -1 }).limit(4),
      Camera.find({}).select('name location ipAddress port status lastConnected lastError'),
      Certificate.countDocuments({ learner: userId }),
    ]);

    const enrolledIds = new Set(progressRecords.map((p) => String(p.course?._id)));
    const recommendedCourses = allCourses.filter((c) => !enrolledIds.has(String(c._id))).slice(0, 4);

    const completedCoursesCount = progressRecords.filter((p) => p.progressPercentage >= 100).length;
    const avgProgress =
      progressRecords.length > 0
        ? Math.round(progressRecords.reduce((acc, p) => acc + p.progressPercentage, 0) / progressRecords.length)
        : 0;

    const passedAssessmentIds = new Set(attempts.filter((a) => a.passed).map((a) => String(a.assessment)));
    const upcomingAssessments = assessments.map((a) => ({
      _id: a._id,
      title: a.title,
      category: a.category,
      passingScore: a.passingScore,
      timeLimitMinutes: a.timeLimitMinutes,
      questionCount: a.questions.length,
      completed: passedAssessmentIds.has(String(a._id)),
    }));

    const connectedCameras = cameras.filter((c) => c.status === 'connected' || c.status === 'streaming');

    res.json({
      stats: {
        enrolledCount: progressRecords.length,
        completedCoursesCount,
        avgProgress,
        certificatesCount,
        assessmentsPassed: passedAssessmentIds.size,
      },
      continueLearning: progressRecords.slice(0, 3),
      recommendedCourses,
      recentlyWatched: req.user.recentlyWatched?.slice(0, 4) || [],
      recentVideos,
      upcomingAssessments,
      recentProcedures,
      cameraSummary: {
        total: cameras.length,
        connected: connectedCameras.length,
        cameras,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load dashboard', error: err.message });
  }
});

module.exports = router;
