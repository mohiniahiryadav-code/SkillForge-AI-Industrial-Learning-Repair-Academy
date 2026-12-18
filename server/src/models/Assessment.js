const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true },
    questionType: {
      type: String,
      enum: ['multiple_choice', 'component_id', 'video_based', 'troubleshooting', 'safety'],
      default: 'multiple_choice',
    },
    imageUrl: { type: String, default: '' },
    videoReference: { type: String, default: '' },
    options: [{ type: String, required: true }],
    correctIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
    points: { type: Number, default: 10 },
  },
  { _id: true }
);

const assessmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    category: { type: String, default: 'General Industrial' },
    passingScore: { type: Number, default: 70 },
    timeLimitMinutes: { type: Number, default: 15 },
    questions: [questionSchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assessment', assessmentSchema);
