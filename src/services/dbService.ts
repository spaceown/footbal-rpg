import mongoose from 'mongoose';
import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

export let redis: Redis;

export const connectDatabase = async () => {
  try {
    if (process.env.MONGO_URI) {
      await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000
      });
      console.log('Connected to MongoDB');
    } else {
      console.warn('MONGO_URI is not defined, skipping MongoDB connection.');
    }

    if (process.env.REDIS_URI) {
      redis = new Redis(process.env.REDIS_URI);
      redis.on('connect', () => console.log('Connected to Redis Cloud'));
      redis.on('error', (err) => console.error('Redis connection error:', err));
    } else {
      console.warn('REDIS_URI is not defined, skipping Redis connection.');
    }
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};
