const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Machine = require('../models/Machine');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Video = require('../models/Video');
const RepairProcedure = require('../models/RepairProcedure');
const Assessment = require('../models/Assessment');
const Camera = require('../models/Camera');
const LearningProgress = require('../models/LearningProgress');
const machinesSeed = require('./machinesSeed');
const { coursesSeed, repairProceduresSeed, assessmentsSeed, sampleVideosSeed } = require('./coursesSeed');

function ensureMachineDiagramSvgs(machines) {
  const diagDir = path.join(__dirname, '..', '..', 'uploads', 'diagrams');
  if (!fs.existsSync(diagDir)) {
    fs.mkdirSync(diagDir, { recursive: true });
  }

  for (const m of machines) {
    const filePath = path.join(diagDir, `${m.slug}.svg`);
    const comps = (m.components || []).slice(0, 6);
    const boxes = comps
      .map((c, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 36 + col * 245;
        const y = 115 + row * 125;
        return `
          <g>
            <rect x="${x}" y="${y}" width="225" height="100" rx="8" fill="#FFFFFF" stroke="#123F36" stroke-width="1.5"/>
            <rect x="${x}" y="${y}" width="225" height="24" rx="8" fill="#123F36"/>
            <text x="${x + 12}" y="${y + 16}" font-family="monospace" font-size="11" fill="#E3B341" font-weight="bold">${c.code || 'COMP-' + (idx + 1)}</text>
            <text x="${x + 12}" y="${y + 46}" font-family="sans-serif" font-size="12" fill="#17251F" font-weight="bold">${escapeXml((c.name || '').slice(0, 28))}</text>
            <text x="${x + 12}" y="${y + 66}" font-family="sans-serif" font-size="10" fill="#75837B">${escapeXml((c.role || '').slice(0, 34))}...</text>
            <text x="${x + 12}" y="${y + 84}" font-family="monospace" font-size="9" fill="#123F36">Loc: ${escapeXml((c.location || '').slice(0, 28))}</text>
          </g>
        `;
      })
      .join('\n');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400" width="800" height="400">
      <rect width="800" height="400" fill="#F5F6F2"/>
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E6DF" stroke-width="0.8"/>
      </pattern>
      <rect width="800" height="400" fill="url(#grid)"/>
      <rect x="20" y="18" width="760" height="72" rx="10" fill="#0D302A"/>
      <text x="38" y="46" font-family="sans-serif" font-size="18" fill="#FFFFFF" font-weight="bold">${escapeXml(m.name)}</text>
      <text x="38" y="70" font-family="monospace" font-size="12" fill="#E3B341">CATEGORY: ${escapeXml(m.category.toUpperCase())} | COMPONENT SCHEMATIC</text>
      ${boxes}
      <text x="36" y="382" font-family="monospace" font-size="10" fill="#75837B">SkillForge AI Technical Reference Diagram • Educational Schematic</text>
    </svg>`;
    fs.writeFileSync(filePath, svg, 'utf8');
  }
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function seedDatabase({ force = false } = {}) {
  const existingMachines = await Machine.countDocuments();
  if (existingMachines > 0 && !force) {
    return { seeded: false, message: 'Database already contains data.' };
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Machine.deleteMany({}),
      Course.deleteMany({}),
      Lesson.deleteMany({}),
      Video.deleteMany({}),
      RepairProcedure.deleteMany({}),
      Assessment.deleteMany({}),
      Camera.deleteMany({}),
      LearningProgress.deleteMany({}),
    ]);
  }

  ensureMachineDiagramSvgs(machinesSeed);

  // 1. Create Demo Users (Learner, Trainer, Admin)
  const salt = await bcrypt.genSalt(10);
  const demoPass = await bcrypt.hash('SkillForge@2026', salt);

  const trainer = await User.create({
    name: 'Marcus Vance',
    email: 'trainer@skillforge.ai',
    passwordHash: demoPass,
    role: 'trainer',
    profile: {
      industrialField: 'Motors, Drives & Electrical Systems',
      experienceLevel: 'Advanced',
      department: 'Industrial Training Academy',
      jobTitle: 'Lead Maintenance Instructor',
      bio: '18 years in plant electrical maintenance and VFD commissioning.',
    },
    skills: ['3-Phase Motors', 'LOTO', 'VFD Diagnostics', 'PLC Troubleshooting'],
  });

  const admin = await User.create({
    name: 'Elena Rostova',
    email: 'admin@skillforge.ai',
    passwordHash: demoPass,
    role: 'admin',
    profile: {
      industrialField: 'Plant Automation & Operations',
      experienceLevel: 'Advanced',
      department: 'Operations Management',
      jobTitle: 'Academy Director & Admin',
      bio: 'Oversees SkillForge AI curriculum, safety standards, and live lab cameras.',
    },
    skills: ['CNC', 'Robotics', 'Safety Compliance', 'Curriculum Design'],
  });

  const learner = await User.create({
    name: 'Alex Rivera',
    email: 'learner@skillforge.ai',
    passwordHash: demoPass,
    role: 'learner',
    profile: {
      industrialField: 'Manufacturing & Conveyor Maintenance',
      experienceLevel: 'Beginner',
      department: 'Assembly Line B',
      jobTitle: 'Junior Maintenance Technician',
      bio: 'New technician building practical skills in motors, conveyors, and LOTO.',
    },
    skills: ['LOTO Basics', 'Multimeter Safety'],
    badges: [
      { title: 'Safety First Initiate', icon: 'ShieldCheck' },
      { title: 'Knowledge Bank Explorer', icon: 'BookOpen' },
    ],
    assignedTrainer: trainer._id,
  });

  // 2. Seed Machines
  const machineDocs = await Machine.insertMany(
    machinesSeed.map((m) => ({
      ...m,
      imageUrl: `/uploads/diagrams/${m.slug}.svg`,
    }))
  );
  const machineBySlug = new Map(machineDocs.map((m) => [m.slug, m]));

  // 3. Seed Repair Procedures
  await RepairProcedure.insertMany(
    repairProceduresSeed.map((rp) => {
      const m = machineBySlug.get(rp.machineSlug);
      return {
        ...rp,
        machineReference: m ? m._id : undefined,
        machineName: m ? m.name : '',
        createdBy: trainer._id,
        approved: true,
      };
    })
  );

  // 4. Seed Courses & Lessons
  const courseBySlug = new Map();
  for (const cData of coursesSeed) {
    const m = machineBySlug.get(cData.machineSlug);
    const course = await Course.create({
      title: cData.title,
      slug: cData.slug,
      description: cData.description,
      category: cData.category,
      skillLevel: cData.skillLevel,
      thumbnailUrl: m ? m.imageUrl : '',
      estimatedHours: cData.estimatedHours,
      learningObjectives: cData.learningObjectives,
      instructor: trainer._id,
      instructorName: trainer.name,
      machineReference: m ? m._id : undefined,
      tags: cData.tags,
      approved: true,
    });

    const lessonIds = [];
    for (const lData of cData.lessons) {
      const lesson = await Lesson.create({
        ...lData,
        course: course._id,
        thumbnailUrl: m ? m.imageUrl : '',
        videoUrl: 'demo://interactive-lesson',
        machineReference: m ? m._id : undefined,
        isDemoMedia: true,
      });
      lessonIds.push(lesson._id);
    }

    course.lessons = lessonIds;
    await course.save();
    courseBySlug.set(course.slug, course);
  }

  // Enroll demo learner in first 2 courses with realistic initial progress
  const motorCourse = courseBySlug.get('industrial-motor-maintenance');
  const conveyorCourse = courseBySlug.get('conveyor-systems-material-handling');
  if (motorCourse && conveyorCourse) {
    learner.enrolledCourses = [motorCourse._id, conveyorCourse._id];
    await learner.save();

    await LearningProgress.create({
      learner: learner._id,
      course: motorCourse._id,
      completedLessons: motorCourse.lessons.slice(0, 2),
      progressPercentage: Math.round((2 / motorCourse.lessons.length) * 100),
      lastAccessed: new Date(),
    });

    await LearningProgress.create({
      learner: learner._id,
      course: conveyorCourse._id,
      completedLessons: conveyorCourse.lessons.slice(0, 1),
      progressPercentage: Math.round((1 / conveyorCourse.lessons.length) * 100),
      lastAccessed: new Date(Date.now() - 86400000),
    });
  }

  // 5. Seed Sample Videos in Video Data Bank
  await Video.insertMany(
    sampleVideosSeed.map((v) => {
      const m = machineBySlug.get(v.machineSlug);
      return {
        ...v,
        machineReference: m ? m._id : undefined,
        videoUrl: 'demo://interactive-video',
        thumbnailUrl: m ? m.imageUrl : '',
        uploadedBy: trainer._id,
        approved: true,
        views: Math.floor(Math.random() * 80) + 15,
      };
    })
  );

  // 6. Seed Assessments
  await Assessment.insertMany(
    assessmentsSeed.map((a) => {
      const c = courseBySlug.get(a.courseSlug);
      return {
        title: a.title,
        description: a.description,
        course: c ? c._id : undefined,
        category: a.category,
        passingScore: a.passingScore,
        timeLimitMinutes: a.timeLimitMinutes,
        questions: a.questions,
        createdBy: trainer._id,
      };
    })
  );

  // 7. Seed Default Configurable ESP32-CAM Profiles (disconnected by default - never faked!)
  await Camera.insertMany([
    {
      name: 'AI Thinker ESP32-CAM Smart Glasses',
      deviceType: 'smart_glasses',
      location: 'Worker First-Person Wearable Headset',
      ipAddress: '10.214.29.45',
      port: 80,
      streamEndpoint: '/',
      snapshotEndpoint: '',
      streamUrl: 'http://10.214.29.45/',
      snapshotUrl: '',
      controlUrl: 'http://10.214.29.45/',
      gatewayUrl: '',
      status: 'disconnected',
      cameraReachability: 'unknown',
      gatewayAvailability: 'not_configured',
      streamPlayback: 'stopped',
      useProxy: false,
      createdBy: admin._id,
    },
    {
      name: 'ESP32-CAM Bench 1 (Motor & Drive Lab)',
      deviceType: 'bench_cam',
      location: 'Training Bay A – Bench 1',
      ipAddress: '192.168.4.1',
      port: 81,
      streamEndpoint: '/stream',
      snapshotEndpoint: '/capture',
      streamUrl: 'http://192.168.4.1:81/stream',
      snapshotUrl: 'http://192.168.4.1/capture',
      status: 'disconnected',
      useProxy: true,
      createdBy: admin._id,
    },
    {
      name: 'ESP32-CAM Conveyor Inspection Rig',
      deviceType: 'bench_cam',
      location: 'Training Bay B – Conveyor Line',
      ipAddress: '192.168.1.120',
      port: 81,
      streamEndpoint: '/stream',
      snapshotEndpoint: '/capture',
      streamUrl: 'http://192.168.1.120:81/stream',
      snapshotUrl: 'http://192.168.1.120/capture',
      status: 'disconnected',
      useProxy: true,
      createdBy: admin._id,
    },
  ]);

  return {
    seeded: true,
    counts: {
      machines: machineDocs.length,
      courses: courseBySlug.size,
      assessments: assessmentsSeed.length,
      repairProcedures: repairProceduresSeed.length,
      videos: sampleVideosSeed.length,
    },
  };
}

module.exports = { seedDatabase };
