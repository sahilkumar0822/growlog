import { Request, Response, NextFunction } from 'express';
import { Logger } from '../utils/logger.js';

const logger = new Logger('HTTP');

// Paths to skip logging (reduce noise)
const SKIP_PATHS = [
  '/.well-known',
  '/favicon.ico',
  '/robots.txt',
];

const shouldSkipLogging = (path: string): boolean => {
  return SKIP_PATHS.some(skipPath => path.startsWith(skipPath));
};

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  // Skip logging for noise endpoints
  if (shouldSkipLogging(req.path)) {
    return next();
  }

  const start = Date.now();
  const requestId = Math.random().toString(36).substring(7);

  // Store request ID for tracing
  req.headers['x-request-id'] = requestId;

  // Log incoming request (simplified for readability)
  logger.info(`→ ${req.method} ${req.path}`, {
    requestId,
    ip: req.ip,
    userAgent: req.get('user-agent')?.substring(0, 50) // Truncate long user agents
  });

  // Capture response
  const originalSend = res.send;
  res.send = function (data: any): Response {
    res.send = originalSend;
    const duration = Date.now() - start;

    const logData = {
      requestId,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      size: res.get('content-length') || '-'
    };

    // Use appropriate log level and format
    if (res.statusCode >= 500) {
      logger.error(`← ${req.method} ${req.path} [${res.statusCode}]`, logData);
    } else if (res.statusCode >= 400) {
      logger.warn(`← ${req.method} ${req.path} [${res.statusCode}]`, logData);
    } else {
      logger.info(`← ${req.method} ${req.path} [${res.statusCode}]`, logData);
    }

    return originalSend.call(this, data);
  };

  next();
};