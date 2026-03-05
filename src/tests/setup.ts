import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

dotenv.config({ path: '.env.test', override: true });

let mongoServer: MongoMemoryServer | null = null;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  if (!process.env.JWT_SECRET_KEY) {
    process.env.JWT_SECRET_KEY = 'test_jwt_secret';
  }

  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri);
  }
}, 120000);

afterEach(async () => {
  const { db } = mongoose.connection;
  if (!db) {
    return;
  }

  const collections = await db.collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
});
