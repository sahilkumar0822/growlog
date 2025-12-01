import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { Logger } from '../utils/logger.js';

const logger = new Logger('AuthMiddleware');

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        logger.warn('Authentication failed: No token provided', {
            path: req.path,
            method: req.method
        });
        return res.status(401).json({ error: 'Access token required' });
    }

    try {
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new Error('JWT_SECRET not configured');
        }

        const decoded = jwt.verify(token, jwtSecret) as JwtPayload & { userId: string; email: string; username: string };
        req.user = decoded;

        logger.debug('Token verified successfully', { userId: decoded.userId });
        next();
    } catch (error) {
        logger.warn('Token verification failed', {
            error: error instanceof Error ? error.message : error
        });
        return res.status(403).json({ error: 'Invalid or expired token' });
    }
};