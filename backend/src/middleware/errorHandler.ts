import { Request, Response, NextFunction } from 'express';
import { AppError, NotFoundError } from '../errors/index.js';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction // all 4 parameters are required for Express to treat this as an error handler
): void {
    if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      error: { name: 'ValidationError', message: 'Invalid JSON in request body' },
    });
    return;
  }
  if (err instanceof AppError) {
    if (!err.isOperational) {
      console.error(`[${err.name}]`, err.message, (err as { originalError?: unknown }).originalError);
      res.status(500).json({
        error: { name: 'InternalServerError', message: 'Something went wrong' },
      });
      return;
    }
    res.status(err.statusCode).json({
      error: { name: err.name, message: err.message },
    });
    return;
  }

  // Unexpected bug: log it, but don't leak details to the client
  console.error('Unexpected error:', err);
  res.status(500).json({
    error: { name: 'InternalServerError', message: 'Something went wrong' },
  });
}

