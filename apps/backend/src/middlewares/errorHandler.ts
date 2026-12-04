import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ErrorMonitoringService } from '../services/errorMonitoringService.js';

export const catchAsync = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[Error]:', err);

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: err.issues
    });
  }

  const statusCode = err.statusCode || err.status || 500;

  if (statusCode >= 500) {
    ErrorMonitoringService.reportError(err).catch(e => console.error('Error reporting failed', e));
  }

  const message = process.env.NODE_ENV === 'production' && statusCode >= 500 
    ? 'Внутренняя ошибка сервера' 
    : err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: message
  });
};
