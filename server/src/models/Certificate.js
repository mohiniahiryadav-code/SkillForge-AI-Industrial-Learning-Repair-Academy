const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    certificateCode: { type: String, required: true, unique: true },
    score: { type: Number, default: 100 },
    issuedAt: { type: Date, default: Date.now },
    disclaimer: {
      type: String,
      default:
        'Training-Completion Certificate issued by SkillForge AI. This certificate verifies completion of platform educational modules and is not a government, statutory, or OSHA/NFPA regulatory license.',
    },
  },
  { timestamps: true }
);

certificateSchema.index({ learner: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Certificate', certificateSchema);
