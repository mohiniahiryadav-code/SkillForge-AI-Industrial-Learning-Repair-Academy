const mongoose = require('mongoose');

const learningProgressSchema = new mongoose.Schema(
  {
    learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    completedLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
    lessonTimestamps: {
      type: Map,
      of: Number,
      default: {},
    },
    progressPercentage: { type: Number, default: 0, min: 0, max: 100 },
    lastAccessed: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

learningProgressSchema.index({ learner: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('LearningProgress', learningProgressSchema);
