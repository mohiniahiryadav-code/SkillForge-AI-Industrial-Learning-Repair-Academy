const mongoose = require('mongoose');

const cameraSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    deviceType: {
      type: String,
      enum: ['smart_glasses', 'bench_cam'],
      default: 'bench_cam',
    },
    location: { type: String, default: 'Shop Floor Bench 1' },
    ipAddress: { type: String, required: true, trim: true },
    port: { type: Number, default: 80 },
    streamEndpoint: { type: String, default: '/' },
    snapshotEndpoint: { type: String, default: '' },
    streamUrl: { type: String, default: '' },
    snapshotUrl: { type: String, default: '' },
    controlUrl: { type: String, default: '' },
    gatewayUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['disconnected', 'connected', 'streaming', 'error'],
      default: 'disconnected',
    },
    cameraReachability: {
      type: String,
      enum: ['unknown', 'reachable', 'unreachable'],
      default: 'unknown',
    },
    gatewayAvailability: {
      type: String,
      enum: ['not_configured', 'unknown', 'available', 'unavailable'],
      default: 'not_configured',
    },
    streamPlayback: {
      type: String,
      enum: ['stopped', 'loading', 'playing', 'error'],
      default: 'stopped',
    },
    lastConnected: { type: Date, default: null },
    lastError: { type: String, default: '' },
    useProxy: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Camera', cameraSchema);
