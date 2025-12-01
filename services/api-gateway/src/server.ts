import "./utils/config.js";
import { createApp } from './app.js';
import { Logger } from './utils/logger.js';


const logger = new Logger('Server');

// Validate required environment variables
const requiredEnvVars = [
  'PORT',
  'AUTH_SERVICE_URL',
  'TASKS_SERVICE_URL',
  'PROOF_SERVICE_URL',
  'NOTES_SERVICE_URL',
  'PUBLIC_SERVICE_URL',
  'JWT_SECRET',
  'ALLOWED_ORIGINS'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
if (missingEnvVars.length > 0) {
  logger.error('Missing required environment variables:', { missing: missingEnvVars });
  process.exit(1);
}

const PORT = process.env.PORT || 3000;

const app = createApp();

const server = app.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
  });
});

export default server;