import mongoose from 'mongoose';
import { env } from './env.ts';

export type StorageMode = 'mongodb' | 'demo';

let activeMode: StorageMode = 'demo';
let connectionDetail = 'Demo Mode active (MONGODB_URI is not configured).';

export async function connectDatabase(): Promise<StorageMode> {
  if (!env.mongodbUri) {
    activeMode = 'demo';
    connectionDetail = 'Demo Mode active — MONGODB_URI is not set. Using temporary in-memory sample data.';
    console.log(`[SmartCart DB] ${connectionDetail}`);
    return activeMode;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 6000,
    });
    activeMode = 'mongodb';
    connectionDetail = 'Connected to MongoDB Atlas database.';
    console.log(`[SmartCart DB] ${connectionDetail}`);
    return activeMode;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown connection error';
    activeMode = 'demo';
    connectionDetail = `MongoDB connection unavailable (${message}). Running in Demo Mode with sample data.`;
    console.warn(`[SmartCart DB] ${connectionDetail}`);
    return activeMode;
  }
}

export function getStorageMode(): StorageMode {
  return activeMode;
}

export function getConnectionDetail(): string {
  return connectionDetail;
}
