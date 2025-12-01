import { Request, Response, NextFunction } from 'express';
import { AppError, getErrorMessage } from '../types/errors';
import { Logger } from '../utils/logger';

const logger = new Logger('ErrorHandler');

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) {
    return next(error);
  }

  // Handle known AppError instances
  if (error instanceof AppError) {
    logger.warn('Handled application error', {
      message: error.message,
      statusCode: error.statusCode,
      path: req.path,
      method: req.method
    });

    res.status(error.statusCode).json({
      error: error.message,
      statusCode: error.statusCode
    });
    return;
  }

  // Handle unknown errors
  const errorMessage = getErrorMessage(error);
  logger.error('Unhandled error', {
    error: errorMessage,
    path: req.path,
    method: req.method,
    stack: error instanceof Error ? error.stack : undefined
  });

  res.status(500).json({
    error: 'Internal server error',
    statusCode: 500
  });
};

// Global unhandled promise rejection handler
export const setupErrorHandlers = (): void => {
  process.on('unhandledRejection', (reason: unknown) => {
    logger.error('Unhandled Promise Rejection', {
      reason: getErrorMessage(reason)
    });
    throw reason;
  });

  process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  });
};