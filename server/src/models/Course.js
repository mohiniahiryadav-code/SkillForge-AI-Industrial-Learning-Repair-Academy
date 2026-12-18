const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    skillLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    thumbnailUrl: { type: String, default: '' },
    estimatedHours: { type: Number, default: 2 },
    learningObjectives: [{ type: String }],
    lessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    instructorName: { type: String, default: 'SkillForge Industrial Faculty' },
    machineReference: { type: mongoose.Schema.Types.ObjectId, ref: 'Machine' },
    tags: [{ type: String }],
    approved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

courseSchema.index({ category: 1, skillLevel: 1 });
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Course', courseSchema);
