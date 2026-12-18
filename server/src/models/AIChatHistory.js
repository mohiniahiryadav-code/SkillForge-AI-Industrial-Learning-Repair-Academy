const mongoose = require('mongoose');

const aiChatHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mode: { type: String, enum: ['beginner', 'advanced'], default: 'beginner' },
    messages: [
      {
        role: { type: String, enum: ['user', 'assistant'], required: true },
        content: { type: String, required: true },
        references: {
          machines: [{ _id: String, name: String, slug: String, category: String }],
          videos: [{ _id: String, title: String, machineCategory: String }],
          procedures: [{ _id: String, title: String, faultCode: String }],
        },
        usedLlm: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

aiChatHistorySchema.index({ user: 1 });

module.exports = mongoose.model('AIChatHistory', aiChatHistorySchema);
