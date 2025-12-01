import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { errorHandler } from './common/middleware/errorHandler';
import { authRoutes } from './modules/auth/auth.routes';
import { Logger } from './common/utils/logger';
import { requestLogger } from './common/middleware/requestLogger';
import { extractUserContext } from './common/middleware/userContext.middleware';

const logger = new Logger('App');

export const createApp = (): Application => {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS configuration (if needed)
  // app.use(cors({
  //   origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  //   credentials: true
  // }));

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Cookie parsing middleware
  app.use(cookieParser());

  // Request logging middleware
  app.use(requestLogger);

  // Health check endpoint
  app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'auth-service',
      uptime: process.uptime()
    });
  });
  
  // Extract user context from gateway headers
  app.use(extractUserContext);

  // API routes
  app.use('/', authRoutes);

  // 404 handler
  app.use('*', (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: 'Route not found',
      path: req.originalUrl
    });
  });

  // Error handling middleware (must be last)
  app.use(errorHandler);

  return app;
};