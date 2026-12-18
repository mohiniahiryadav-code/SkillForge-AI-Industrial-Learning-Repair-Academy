const mongoose = require('mongoose');

const assessmentAttemptSchema = new mongoose.Schema(
  {
    learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assessment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true },
    answers: [
      {
        questionId: mongoose.Schema.Types.ObjectId,
        selectedIndex: Number,
        isCorrect: Boolean,
      },
    ],
    score: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    timeSpentSeconds: { type: Number, default: 0 },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

assessmentAttemptSchema.index({ learner: 1, assessment: 1 });

module.exports = mongoose.model('AssessmentAttempt', assessmentAttemptSchema);
