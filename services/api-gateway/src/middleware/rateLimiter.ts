import rateLimit from 'express-rate-limit';
import { Logger } from '../utils/logger.js';

const logger = new Logger('RateLimiter');

export const createRateLimiter = (maxRequests: number = 100, windowMs: number = 60 * 1000) => {
  return rateLimit({
    windowMs,
    max: maxRequests,
    message: {
      error: 'Too many requests from this IP, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        path: req.path,
        method: req.method
      });
      res.status(429).json({
        error: 'Too many requests from this IP, please try again later'
      });
    }
  });
};