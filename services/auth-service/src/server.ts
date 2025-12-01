import './common/utils/config';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './common/utils/database';
import { initializeRedis, disconnectRedis } from './common/services/redis.service';
import { Logger } from './common/utils/logger';
import { setupErrorHandlers } from './common/middleware/errorHandler';
import { getErrorMessage } from './common/types/errors';

const logger = new Logger('Server');

// Validate required environment variables
const requiredEnvVars = [
  'PORT',
  'MONGO_URI',
  'JWT_SECRET',
  'ENCRYPTION_KEY'
];

const validateEnvironment = (): void => {
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    logger.error('Missing required environment variables', { 
      missing: missingVars 
    });
    throw new Error(`Missing environment variables: ${missingVars.join(', ')}`);
  }

  // Validate ENCRYPTION_KEY length
  if (process.env.ENCRYPTION_KEY && process.env.ENCRYPTION_KEY.length !== 32) {
    throw new Error('ENCRYPTION_KEY must be exactly 32 characters long');
  }
};

const startServer = async (): Promise<void> => {
  try {
    // Validate environment
    validateEnvironment();

    // Setup global error handlers
    setupErrorHandlers();

    // Connect to database
    await connectDatabase();

    // Initialize Redis
    await initializeRedis();

    // Create Express app
    const app = createApp();

    const PORT = process.env.PORT || 3001;

    // Start HTTP server
    const server = app.listen(PORT, () => {
      logger.info(`Auth Service running on port ${PORT}`, {
        environment: process.env.NODE_ENV || 'development',
        nodeVersion: process.version
      });
    });

    // Graceful shutdown handler
    const gracefulShutdown = async (signal: string): Promise<void> => {
      logger.info(`Received ${signal}, starting graceful shutdown`);
      
      // Close HTTP server
      server.close(async () => {
        logger.info('HTTP server closed');

        try {
          // Close database connection
          await disconnectDatabase();
          
          // Close Redis connection
          await disconnectRedis();

          logger.info('All connections closed, exiting process');
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown', { 
            error: getErrorMessage(error) 
          });
          process.exit(1);
        }
      });

      // Force close after 10 seconds
      setTimeout(() => {
        logger.error('Could not close connections gracefully, forcing shutdown');
        process.exit(1);
      }, 10000);
    };

    // Listen for termination signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server', { 
      error: getErrorMessage(error) 
    });
    process.exit(1);
  }
};

// Start the server
startServer();