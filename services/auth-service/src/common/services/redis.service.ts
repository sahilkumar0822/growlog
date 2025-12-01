import { createClient, RedisClientType } from 'redis';
import { Logger } from '../utils/logger';
import { getErrorMessage } from '../types/errors';

const logger = new Logger('RedisService');

class RedisService {
  private client: RedisClientType | null = null;
  private isConnecting = false;

  async initialize(): Promise<void> {
    if (this.client || this.isConnecting) {
      return;
    }

    this.isConnecting = true;

    try {
      const redisUrl = process.env.REDIS_URI || 'redis://localhost:6379';
      
      this.client = createClient({ 
        url: redisUrl,
        socket: {
          reconnectStrategy: (retries) => {
            if (retries > 10) {
              logger.error('Redis reconnection failed after 10 attempts');
              return new Error('Redis reconnection limit exceeded');
            }
            return Math.min(retries * 100, 3000);
          }
        }
      });
      
      this.client.on('error', (error: Error) => {
        logger.error('Redis Client Error', { error: getErrorMessage(error) });
      });

      this.client.on('connect', () => {
        logger.info('Redis connecting...');
      });

      this.client.on('ready', () => {
        logger.info('Redis connection ready');
      });

      this.client.on('reconnecting', () => {
        logger.warn('Redis reconnecting...');
      });

      await this.client.connect();
    } catch (error) {
      logger.error('Failed to connect to Redis', { error: getErrorMessage(error) });
      this.client = null;
      throw error;
    } finally {
      this.isConnecting = false;
    }
  }

  private ensureConnection(): void {
    if (!this.client || !this.client.isOpen) {
      throw new Error('Redis client not connected');
    }
  }

  async set(key: string, value: string, expireInSeconds?: number): Promise<void> {
    this.ensureConnection();

    try {
      if (expireInSeconds) {
        await this.client!.set(key, value, { EX: expireInSeconds });
      } else {
        await this.client!.set(key, value);
      }
    } catch (error) {
      logger.error('Redis SET operation failed', { 
        key, 
        error: getErrorMessage(error) 
      });
      throw new Error('Failed to store data in Redis');
    }
  }

  async get(key: string): Promise<string | null> {
    this.ensureConnection();

    try {
      return await this.client!.get(key);
    } catch (error) {
      logger.error('Redis GET operation failed', { 
        key, 
        error: getErrorMessage(error) 
      });
      throw new Error('Failed to retrieve data from Redis');
    }
  }

  async del(key: string): Promise<void> {
    this.ensureConnection();

    try {
      await this.client!.del(key);
    } catch (error) {
      logger.error('Redis DEL operation failed', { 
        key, 
        error: getErrorMessage(error) 
      });
      throw new Error('Failed to delete data from Redis');
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.quit();
        this.client = null;
        logger.info('Redis disconnected successfully');
      } catch (error) {
        logger.error('Redis disconnect failed', { error: getErrorMessage(error) });
      }
    }
  }
}

// Singleton instance
let redisServiceInstance: RedisService | null = null;

export const getRedisService = (): RedisService => {
  if (!redisServiceInstance) {
    redisServiceInstance = new RedisService();
  }
  return redisServiceInstance;
};

// For external initialization
export const initializeRedis = async (): Promise<void> => {
  const service = getRedisService();
  await service.initialize();
};

// For cleanup
export const disconnectRedis = async (): Promise<void> => {
  if (redisServiceInstance) {
    await redisServiceInstance.disconnect();
    redisServiceInstance = null;
  }
};