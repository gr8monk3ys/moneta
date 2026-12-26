import type { NextFunction, Response } from 'express';
import { ApiError } from '../errors.js';
import { logError, type RequestLoggerRequest } from '../logger.js';

// Express's own failures (unreadable JSON, a body over the limit) carry a 4xx `status`.
function toClientError(err: unknown): unknown {
  const status = err instanceof Error && 'status' in err ? err.status : undefined;
  if (err instanceof ApiError || typeof status !== 'number' || status < 400 || status >= 500) {
    return err;
  }
  return new ApiError(status, status === 413 ? 'Request body is too large' : 'Invalid request body');
}

export function errorHandler(rawError: unknown, req: RequestLoggerRequest, res: Response, _next: NextFunction): void {
  const err = toClientError(rawError);
  if (err instanceof ApiError) {
    logError({
      message: err.message,
      requestId: req.requestId,
      path: req.path,
      method: req.method,
      statusCode: err.statusCode
    });
    res.status(err.statusCode).json({ error: err.message, details: err.details });
    return;
  }

  logError({
    message: 'Unhandled error',
    requestId: req.requestId,
    path: req.path,
    method: req.method,
    statusCode: 500,
    error: err instanceof Error ? err.message : 'unknown'
  });
  res.status(500).json({ error: 'Internal server error' });
}
