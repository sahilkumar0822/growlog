import mongoose from 'mongoose';
import { Logger } from './logger';
import { getErrorMessage } from '../types/errors';

const logger = new Logger('Database');

class Database {
  private isConnected = false;

  async connect(): Promise<void> {
    if (this.isConnected) {
      logger.info('Database already connected');
      return;
    }

    try {
      const mongoUri = process.env.MONGO_URI;
      
      if (!mongoUri) {
        throw new Error('MONGO_URI environment variable is required');
      }

      mongoose.set('strictQuery', true);

      await mongoose.connect(mongoUri, {
        maxPoolSize: 10,
        minPoolSize: 5,
        socketTimeoutMS: 45000,
        serverSelectionTimeoutMS: 10000
      });

      this.isConnected = true;

      mongoose.connection.on('connected', () => {
        logger.info('MongoDB connected successfully');
      });

      mongoose.connection.on('error', (error: Error) => {
        logger.error('MongoDB connection error', { 
          error: getErrorMessage(error) 
        });
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
        this.isConnected = false;
      });

      logger.info('Database connection established');
    } catch (error) {
      logger.error('Failed to connect to database', { 
        error: getErrorMessage(error) 
      });
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      logger.info('Database disconnected successfully');
    } catch (error) {
      logger.error('Failed to disconnect from database', { 
        error: getErrorMessage(error) 
      });
      throw error;
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

let databaseInstance: Database | null = null;

export const getDatabase = (): Database => {
  if (!databaseInstance) {
    databaseInstance = new Database();
  }
  return databaseInstance;
};

// For external use
export const connectDatabase = async (): Promise<void> => {
  const db = getDatabase();
  await db.connect();
};

export const disconnectDatabase = async (): Promise<void> => {
  if (databaseInstance) {
    await databaseInstance.disconnect();
    databaseInstance = null;
  }
};