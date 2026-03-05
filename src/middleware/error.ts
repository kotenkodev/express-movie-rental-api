import { NextFunction, Request, Response } from 'express';
import winston from 'winston';

type HttpError = Error & {
  status?: number;
  statusCode?: number;
};

function error(
  err: HttpError,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  winston.error(err.message, {
    stack: err.stack,
    method: req.method,
    path: req.originalUrl,
    statusCode: err?.status || err?.statusCode || 500,
  });

  const message = err?.message || 'An error occurred.';
  const statusCode = err?.status || err?.statusCode || 500;

  res.status(statusCode).json({ error: message });
}

// Debugging example:
//  const err = new Error('Test error handling middleware');
//  err.status = 401; // or 400, 404, etc.
//  throw err;

export default error;
