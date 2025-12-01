

import { Request, Response, NextFunction } from 'express';
import { Logger } from '../utils/logger';

const logger = new Logger('UserContext');


/**
 * Extract user context from gateway headers
 * This just extracts user info from headers into req.user
 */
export const extractUserContext = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.headers['x-user-id'] as string;
  const userEmail = req.headers['x-user-email'] as string;
  const username = req.headers['x-user-username'] as string;

  // If headers exist, populate req.user
  if (userId) {
    req.user = {
      userId,
      email: userEmail || '',
      username: username || '',
    };
    
    logger.debug('User context extracted', { userId, username });
  }

  // Always continue - this is not a guard, just a context extractor
  next();
};




/**
 * Require user context (for protected routes)
 * Use this to enforce that a route must have user info
 */
export const requireUser = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user?.userId) {
    logger.warn('Protected route accessed without user context', {
      path: req.path,
      method: req.method
    });
    
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'This request must come through the API Gateway with valid authentication'
    });
  }
  
  next();
};


/**
 * Optional: Verify request came from your gateway (security layer)
 */
export const verifyGatewayOrigin = (req: Request, res: Response, next: NextFunction) => {
  const gatewaySecret = req.headers['x-gateway-secret'] as string;
  
  if (!gatewaySecret || gatewaySecret !== process.env.GATEWAY_SECRET) {
    logger.warn('Request not from authorized gateway', {
      path: req.path,
      ip: req.ip
    });
    
    return res.status(403).json({ 
      error: 'Forbidden',
      message: 'Direct access to this service is not allowed'
    });
  }
  
  next();
};

