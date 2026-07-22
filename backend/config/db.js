const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/connectsphere';

    if (process.env.MONGODB_URI) {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
      console.log('MongoDB connected');
      return;
    }

    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri(), { dbName: 'connectsphere' });
    console.log('MongoDB memory server connected');
  } catch (error) {
    console.warn('MongoDB connection unavailable, continuing with in-memory fallback.');
    if (!mongoServer) {
      mongoServer = await MongoMemoryServer.create();
    }
    await mongoose.connect(mongoServer.getUri(), { dbName: 'connectsphere' });
    console.log('MongoDB memory server connected after fallback');
  }
};

module.exports = connectDB;
