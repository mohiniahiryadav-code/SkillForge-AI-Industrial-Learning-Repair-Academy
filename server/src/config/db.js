const mongoose = require('mongoose');

let memoryServer = null;
let dbMode = 'external';

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/skillforge_ai';
  const forceMemory = process.env.USE_IN_MEMORY_DB === 'true';

  if (!forceMemory) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 3000,
      });
      dbMode = 'mongodb';
      console.log(`[DB] Connected to MongoDB at ${uri}`);
      return { mode: dbMode, uri };
    } catch (err) {
      console.warn(`[DB] Could not connect to ${uri} (${err.message}).`);
      throw err;
    }
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'skillforge_ai' },
  });
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  dbMode = 'memory';
  console.log(`[DB] Connected to in-memory MongoDB instance at ${memUri}`);
  return { mode: dbMode, uri: memUri };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

function getDBMode() {
  return dbMode;
}

module.exports = { connectDB, disconnectDB, getDBMode };
