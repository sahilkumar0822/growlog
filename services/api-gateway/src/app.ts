import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { Logger } from './utils/logger.js';
import { createRateLimiter } from './middleware/rateLimiter.js';
import { authenticateToken } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { setupProxies } from './proxy/setupProxies.js';
import { requestLogger } from './middleware/requestLogger.js';

const logger = new Logger('App');

export const createApp = () => {
  const app = express();

  // Security middleware
  app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  }));

  // CORS configuration
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173'];
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true
  }));

  // Cookie parsing middleware
  app.use(cookieParser());

  // Request logging middleware
  app.use(requestLogger);

  // Global rate limiting
  app.use(createRateLimiter());

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'api-gateway'
    });
  });

  // Public routes (no authentication)
  const publicPaths = [
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/refresh',
    '/api/auth/github/authorize',
    '/api/auth/github/callback',
    '/api/auth/youtube/authorize',
    '/api/auth/youtube/callback',
    '/api/public'
  ];

  // Auth middleware for protected routes
  app.use((req, res, next) => {
    const isPublicRoute = publicPaths.some(path =>
      req.path.startsWith(path)
    );

    if (isPublicRoute) {
      return next();
    }

    return authenticateToken(req, res, next);
  });

  // Setup proxies
  setupProxies(app);

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Error handling middleware 
  app.use(errorHandler);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  return app;
};