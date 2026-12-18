const mongoose = require('mongoose');

const cameraSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, default: 'Shop Floor Bench 1' },
    ipAddress: { type: String, required: true, trim: true },
    port: { type: Number, default: 80 },
    streamEndpoint: { type: String, default: '/stream' },
    snapshotEndpoint: { type: String, default: '/capture' },
    status: {
      type: String,
      enum: ['disconnected', 'connected', 'streaming', 'error'],
      default: 'disconnected',
    },
    lastConnected: { type: Date, default: null },
    lastError: { type: String, default: '' },
    useProxy: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Camera', cameraSchema);
