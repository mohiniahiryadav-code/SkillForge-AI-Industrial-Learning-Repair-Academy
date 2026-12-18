const mongoose = require('mongoose');

const DATA_BANK_CATEGORIES = [
  'Machine Operation',
  'Machine Inspection',
  'Fault Detection',
  'Troubleshooting',
  'Component Replacement',
  'Preventive Maintenance',
  'Repair Demonstrations',
  'Safety Training',
];

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    dataBankCategory: {
      type: String,
      enum: DATA_BANK_CATEGORIES,
      default: 'Repair Demonstrations',
    },
    machineCategory: { type: String, required: true },
    machineReference: { type: mongoose.Schema.Types.ObjectId, ref: 'Machine' },
    component: { type: String, default: 'General Assembly' },
    repairTopic: { type: String, default: '' },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    instructorName: { type: String, default: 'SkillForge Instructor' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    durationSeconds: { type: Number, default: 120 },
    chapters: [
      {
        timeSeconds: Number,
        title: String,
      },
    ],
    tags: [{ type: String }],
    skillLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    safetyNotes: { type: String, default: 'Follow Lockout/Tagout (LOTO) and wear required PPE before servicing.' },
    sourceType: {
      type: String,
      enum: ['upload', 'esp32_recording', 'sample_demo'],
      default: 'upload',
    },
    approved: { type: Boolean, default: true },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

videoSchema.index({ title: 'text', description: 'text', tags: 'text', component: 'text', repairTopic: 'text' });
videoSchema.index({ dataBankCategory: 1, machineCategory: 1, approved: 1 });

module.exports = mongoose.model('Video', videoSchema);
module.exports.DATA_BANK_CATEGORIES = DATA_BANK_CATEGORIES;
