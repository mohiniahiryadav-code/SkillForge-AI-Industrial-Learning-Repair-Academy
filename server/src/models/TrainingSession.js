const mongoose = require('mongoose');

const trainingSessionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    topic: { type: String, default: 'Live Equipment Inspection' },
    learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    camera: { type: mongoose.Schema.Types.ObjectId, ref: 'Camera' },
    cameraName: { type: String, default: '' },
    deviceType: {
      type: String,
      enum: ['smart_glasses', 'bench_cam'],
      default: 'bench_cam',
    },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date, default: null },
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
    },
    recordingUrl: { type: String, default: '' },
    snapshotUrls: [{ type: String }],
    instructions: [{ type: String }],
    warnings: [{ type: String }],
    checklist: [
      {
        item: String,
        completed: { type: Boolean, default: false },
      },
    ],
    observations: [
      {
        timestampSeconds: Number,
        note: String,
        authorName: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    repairInstructions: [
      {
        instruction: String,
        senderName: String,
        sentAt: { type: Date, default: Date.now },
      },
    ],
    sessionNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TrainingSession', trainingSessionSchema);
