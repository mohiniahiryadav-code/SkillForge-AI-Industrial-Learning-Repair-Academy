const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    order: { type: Number, default: 1 },
    description: { type: String, required: true },
    learningObjectives: [{ type: String }],
    keyTakeaways: [{ type: String }],
    videoUrl: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    durationSeconds: { type: Number, default: 180 },
    chapters: [
      {
        timeSeconds: Number,
        title: String,
      },
    ],
    captionsText: { type: String, default: '' },
    resources: [
      {
        title: String,
        fileUrl: String,
        fileType: String,
      },
    ],
    machineReference: { type: mongoose.Schema.Types.ObjectId, ref: 'Machine' },
    isDemoMedia: { type: Boolean, default: true },
  },
  { timestamps: true }
);

lessonSchema.index({ course: 1, order: 1 });

module.exports = mongoose.model('Lesson', lessonSchema);
