require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { connectDB, getDBMode } = require('./config/db');
const { seedDatabase } = require('./seed');

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const machineRoutes = require('./routes/machines');
const courseRoutes = require('./routes/courses');
const videoRoutes = require('./routes/videos');
const cameraRoutes = require('./routes/cameras');
const aiRoutes = require('./routes/ai');
const assessmentRoutes = require('./routes/assessments');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Serve uploaded videos, snapshots, thumbnails, and technical SVG diagrams
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SkillForge AI API',
    dbMode: getDBMode(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/machines', machineRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/cameras', cameraRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/admin', adminRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('[API Error]', err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'Uploaded file exceeds maximum allowed size limit.' });
  }
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDB();
  const seedResult = await seedDatabase({ force: false });
  if (seedResult.seeded) {
    console.log('[SEED] Auto-seeded initial industrial dataset:', seedResult.counts);
  }
  app.listen(PORT, () => {
    console.log(`[SERVER] SkillForge AI backend running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
