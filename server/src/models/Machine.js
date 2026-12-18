const mongoose = require('mongoose');

const MACHINE_CATEGORIES = [
  'Electrical Systems',
  'Mechanical Systems',
  'Motors and Drives',
  'CNC Machines',
  'Conveyor Systems',
  'Hydraulic Systems',
  'Pneumatic Systems',
  'Industrial Robotics',
  'Manufacturing Equipment',
  'Sensors and Automation',
  'Preventive Maintenance',
  'Safety and Emergency Procedures',
];

const componentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, default: '' },
    role: { type: String, required: true },
    location: { type: String, default: '' },
    inspectionPoints: [{ type: String }],
  },
  { _id: true }
);

const faultSchema = new mongoose.Schema(
  {
    faultCode: { type: String, required: true },
    title: { type: String, required: true },
    symptoms: [{ type: String }],
    possibleCauses: [{ type: String }],
    diagnosticProcedure: [{ type: String }],
    repairProcedure: [{ type: String }],
    severity: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
  },
  { _id: true }
);

const machineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, enum: MACHINE_CATEGORIES, required: true },
    imageUrl: { type: String, default: '' },
    description: { type: String, required: true },
    purposeAndApplications: { type: String, required: true },
    workingPrinciple: { type: String, required: true },
    components: [componentSchema],
    operatingInstructions: [{ type: String }],
    maintenanceRequirements: [{ type: String }],
    commonFaults: [faultSchema],
    requiredTools: [{ type: String }],
    safetyRequirements: [{ type: String }],
    relatedManuals: [
      {
        title: String,
        version: String,
        summary: String,
      },
    ],
    faqs: [
      {
        question: String,
        answer: String,
      },
    ],
    interactiveType: {
      type: String,
      enum: ['motor', 'conveyor', 'hydraulic', 'pneumatic', 'cnc', 'general'],
      default: 'general',
    },
    keywords: [{ type: String }],
    approved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

machineSchema.index({
  name: 'text',
  category: 'text',
  description: 'text',
  keywords: 'text',
  'components.name': 'text',
  'commonFaults.faultCode': 'text',
  'commonFaults.title': 'text',
  'commonFaults.symptoms': 'text',
  'commonFaults.possibleCauses': 'text',
});
machineSchema.index({ category: 1 });

module.exports = mongoose.model('Machine', machineSchema);
module.exports.MACHINE_CATEGORIES = MACHINE_CATEGORIES;
