const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['learner', 'trainer', 'admin'],
      default: 'learner',
    },
    profile: {
      industrialField: { type: String, default: 'General Manufacturing' },
      experienceLevel: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        default: 'Beginner',
      },
      department: { type: String, default: 'Maintenance & Operations' },
      jobTitle: { type: String, default: 'Apprentice Technician' },
      bio: { type: String, default: '' },
    },
    skills: [{ type: String }],
    badges: [
      {
        title: String,
        icon: String,
        earnedAt: { type: Date, default: Date.now },
      },
    ],
    enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    recentlyWatched: [
      {
        video: { type: mongoose.Schema.Types.ObjectId, ref: 'Video' },
        lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
        title: String,
        watchedAt: { type: Date, default: Date.now },
      },
    ],
    assignedTrainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isActive: 1 });

module.exports = mongoose.model('User', userSchema);
