require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('./index');

(async () => {
  try {
    await connectDB();
    const res = await seedDatabase({ force: true });
    console.log('[SEED] Completed:', res);
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[SEED] Failed:', err);
    process.exit(1);
  }
})();
