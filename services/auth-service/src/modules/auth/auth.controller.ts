import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as authService from './auth.service';
import { Logger } from '../../common/utils/logger';
import { ValidationError } from '../../common/types/errors';

const logger = new Logger('AuthController');

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new ValidationError('Validation failed');
    }

    const { user, tokens } = await authService.register(req.body);

    res.status(201).json({
      success: true,
      data: {
        user,
        // accessToken: tokens.accessToken,
        // refreshToken: tokens.refreshToken
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new ValidationError('Validation failed');
    }

    const { user, tokens } = await authService.login(req.body);

    // Set refresh token in httpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,                    // JavaScript cannot access
      secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
      sameSite: 'strict',                // CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000,  // 7 days in milliseconds
      path: '/'                          // Available to all routes
    });

    // Set access token in httpOnly cookie
    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: true,                    // JavaScript cannot access
      secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
      sameSite: 'strict',                // CSRF protection
      maxAge: 15 * 60 * 1000,  // 15 min in milliseconds
      path: '/'                          // Available to all routes
    });


    res.status(200).json({
      success: true,
      data: {
        user,
        // accessToken: tokens.accessToken,
        // refreshToken: tokens.refreshToken
      }
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new ValidationError('Validation failed');
    }

    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        error: 'Refresh token not found'
      });
      return;
    }

    const { accessToken } = await authService.refreshAccessToken(refreshToken);

    // Set access token in httpOnly cookie
    res.cookie('accessToken', accessToken, {
      httpOnly: true,                    // JavaScript cannot access
      secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
      sameSite: 'strict',                // CSRF protection
      maxAge: 15 * 60 * 1000,  // 15 min in milliseconds
      path: '/'                          // Available to all routes
    });


    res.status(200).json({
      success: true,
      data: { accessToken }
    });
    return;
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      throw new ValidationError('User ID not found in request');
    }

    await authService.logout(userId);

    // Clear the cookie
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/'
    });

    res.clearCookie('accessToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/'
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.userId;

    console.log('Getting current user for userId:', req.user);

    if (!userId) {
      throw new ValidationError('User ID not found in request');
    }

    const user = await authService.getCurrentUser(userId);

    res.status(200).json({
      success: true,
      data: {
        user,
        integrations: {
          github: user.integrations?.github?.connected || false,
          youtube: user.integrations?.youtube?.connected || false
        }
      }
    });
  } catch (error) {
    next(error);
  }
};