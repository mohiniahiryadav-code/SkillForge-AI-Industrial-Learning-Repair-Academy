const express = require('express');
const Assessment = require('../models/Assessment');
const AssessmentAttempt = require('../models/AssessmentAttempt');
const Certificate = require('../models/Certificate');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const [assessments, attempts] = await Promise.all([
      Assessment.find({}).populate('course', 'title slug').sort({ createdAt: 1 }),
      AssessmentAttempt.find({ learner: req.user._id }).sort({ completedAt: -1 }),
    ]);

    const bestByAssessment = {};
    for (const att of attempts) {
      const key = String(att.assessment);
      if (!bestByAssessment[key] || att.score > bestByAssessment[key].score) {
        bestByAssessment[key] = att;
      }
    }

    const list = assessments.map((a) => ({
      _id: a._id,
      title: a.title,
      description: a.description,
      course: a.course,
      category: a.category,
      passingScore: a.passingScore,
      timeLimitMinutes: a.timeLimitMinutes,
      questionCount: a.questions.length,
      bestAttempt: bestByAssessment[String(a._id)] || null,
    }));

    res.json({ assessments: list });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load assessments', error: err.message });
  }
});

router.get('/my/attempts', protect, async (req, res) => {
  try {
    const attempts = await AssessmentAttempt.find({ learner: req.user._id })
      .populate('assessment', 'title category passingScore')
      .sort({ completedAt: -1 });
    res.json({ attempts });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load attempts', error: err.message });
  }
});

router.get('/my/certificates', protect, async (req, res) => {
  try {
    const certificates = await Certificate.find({ learner: req.user._id })
      .populate('course', 'title category skillLevel estimatedHours')
      .populate('learner', 'name email')
      .sort({ issuedAt: -1 });
    res.json({ certificates });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load certificates', error: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id).populate('course', 'title slug');
    if (!assessment) return res.status(404).json({ message: 'Assessment not found.' });

    // Strip correctIndex before sending to learner
    const sanitizedQuestions = assessment.questions.map((q) => ({
      _id: q._id,
      prompt: q.prompt,
      questionType: q.questionType,
      imageUrl: q.imageUrl,
      videoReference: q.videoReference,
      options: q.options,
      points: q.points,
    }));

    res.json({
      assessment: {
        _id: assessment._id,
        title: assessment.title,
        description: assessment.description,
        course: assessment.course,
        category: assessment.category,
        passingScore: assessment.passingScore,
        timeLimitMinutes: assessment.timeLimitMinutes,
        questions: sanitizedQuestions,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load assessment', error: err.message });
  }
});

router.post('/:id/submit', protect, async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) return res.status(404).json({ message: 'Assessment not found.' });

    const { answers = [], timeSpentSeconds = 0 } = req.body;
    const answerMap = new Map(answers.map((a) => [String(a.questionId), Number(a.selectedIndex)]));

    let earnedPoints = 0;
    let totalPoints = 0;
    const gradedAnswers = [];
    const review = [];

    for (const q of assessment.questions) {
      const pts = q.points || 10;
      totalPoints += pts;
      const selectedIndex = answerMap.has(String(q._id)) ? answerMap.get(String(q._id)) : -1;
      const isCorrect = selectedIndex === q.correctIndex;
      if (isCorrect) earnedPoints += pts;

      gradedAnswers.push({ questionId: q._id, selectedIndex, isCorrect });
      review.push({
        questionId: q._id,
        prompt: q.prompt,
        options: q.options,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const passed = score >= assessment.passingScore;

    const attempt = await AssessmentAttempt.create({
      learner: req.user._id,
      assessment: assessment._id,
      answers: gradedAnswers,
      score,
      passed,
      timeSpentSeconds: Number(timeSpentSeconds) || 0,
      completedAt: new Date(),
    });

    let certificate = null;
    if (passed && assessment.course) {
      certificate = await Certificate.findOne({ learner: req.user._id, course: assessment.course });
      if (!certificate) {
        const code = `SF-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        certificate = await Certificate.create({
          learner: req.user._id,
          course: assessment.course,
          certificateCode: code,
          score,
        });
        await User.findByIdAndUpdate(req.user._id, {
          $push: {
            badges: { title: `${assessment.category} Certified`, icon: 'Award' },
          },
        });
      }
    }

    res.json({
      attempt,
      score,
      passed,
      passingScore: assessment.passingScore,
      review,
      certificate,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit assessment', error: err.message });
  }
});

router.post('/', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const assessment = await Assessment.create({
      ...req.body,
      createdBy: req.user._id,
    });
    res.status(201).json({ assessment });
  } catch (err) {
    res.status(400).json({ message: 'Failed to create assessment', error: err.message });
  }
});

module.exports = router;
