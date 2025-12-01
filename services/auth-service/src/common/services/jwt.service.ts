import jwt from 'jsonwebtoken';
import { Logger } from '../utils/logger';
import { getRedisService } from './redis.service';
import { AuthenticationError, getErrorMessage } from '../types/errors';

const logger = new Logger('JWTService');

interface TokenPayload {
  userId: string;
  email: string;
  username: string;
  name: string;
}

interface RefreshTokenPayload {
  userId: string;
}

interface JWTConfig {
  secret: string;
  accessTokenExpiry: string;
  refreshTokenExpiry: string;
}

let config: JWTConfig | null = null;

const getConfig = (): JWTConfig => {
  if (!config) {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET environment variable is required');
    }

    config = {
      secret,
      accessTokenExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
      refreshTokenExpiry: process.env.JWT_REFRESH_EXPIRY || '7d'
    };
  }

  return config;
};

export const generateAccessToken = (payload: TokenPayload): string => {
  try {
    const { secret, accessTokenExpiry } = getConfig();
    return jwt.sign(payload, secret, {
      expiresIn: accessTokenExpiry as any
    });
  } catch (error) {
    logger.error('Failed to generate access token', {
      error: getErrorMessage(error)
    });
    throw new Error('Token generation failed');
  }
};

export const generateRefreshToken = async (payload: RefreshTokenPayload): Promise<string> => {
  try {
    const { secret, refreshTokenExpiry } = getConfig();
    const redisService = getRedisService();
    
    const token = jwt.sign(payload, secret, {
      expiresIn: refreshTokenExpiry as any
    });

    // Store refresh token in Redis with 7 day expiry
    await redisService.set(
      `refresh_token:${payload.userId}`,
      token,
      7 * 24 * 60 * 60
    );

    return token;
  } catch (error) {
    logger.error('Failed to generate refresh token', {
      error: getErrorMessage(error),
      userId: payload.userId
    });
    throw new Error('Token generation failed');
  }
};

export const verifyToken = <T = TokenPayload>(token: string): T => {
  try {
    const { secret } = getConfig();
    return jwt.verify(token, secret) as T;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AuthenticationError('Token has expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AuthenticationError('Invalid token');
    }
    logger.error('Token verification failed', { error: getErrorMessage(error) });
    throw new AuthenticationError('Token verification failed');
  }
};

export const revokeRefreshToken = async (userId: string): Promise<void> => {
  try {
    const redisService = getRedisService();
    await redisService.del(`refresh_token:${userId}`);
    logger.debug('Refresh token revoked', { userId });
  } catch (error) {
    logger.error('Failed to revoke refresh token', {
      userId,
      error: getErrorMessage(error)
    });
    throw new Error('Token revocation failed');
  }
};

export const isRefreshTokenValid = async (userId: string, token: string): Promise<boolean> => {
  try {
    const redisService = getRedisService();
    const storedToken = await redisService.get(`refresh_token:${userId}`);
    return storedToken === token;
  } catch (error) {
    logger.error('Failed to validate refresh token', {
      userId,
      error: getErrorMessage(error)
    });
    return false;
  }
};

// For testing purposes
export const resetConfig = (): void => {
  config = null;
};