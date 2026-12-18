const mongoose = require('mongoose');

const repairProcedureSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    machineReference: { type: mongoose.Schema.Types.ObjectId, ref: 'Machine' },
    machineName: { type: String, default: '' },
    machineCategory: { type: String, required: true },
    component: { type: String, required: true },
    faultCode: { type: String, default: '' },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    estimatedMinutes: { type: Number, default: 30 },
    requiredTools: [{ type: String }],
    safetyEquipment: [{ type: String }],
    lotoRequired: { type: Boolean, default: true },
    steps: [
      {
        stepNumber: Number,
        title: String,
        instruction: String,
        warning: String,
        verification: String,
      },
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

repairProcedureSchema.index({ title: 'text', machineCategory: 'text', component: 'text', faultCode: 'text' });

module.exports = mongoose.model('RepairProcedure', repairProcedureSchema);
