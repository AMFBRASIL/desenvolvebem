import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err.message || 'Erro interno do servidor';

  // Log error com destaque especial para rotas de assessment
  if (req.path?.includes('/assessments/') && req.method === 'PUT' && req.path.includes('/answers')) {
    console.error('\n');
    console.error('████████████████████████████████████████████████████████████████████████████');
    console.error('████████████████████████████████████████████████████████████████████████████');
    console.error('████ [ERROR HANDLER] ❌ ERRO CAPTURADO EM PUT /answers ████');
    console.error('████████████████████████████████████████████████████████████████████████████');
    console.error('████████████████████████████████████████████████████████████████████████████');
    console.error(`[ERROR HANDLER] Status Code: ${statusCode}`);
    console.error(`[ERROR HANDLER] Message: ${message}`);
    console.error(`[ERROR HANDLER] URL: ${req.url}`);
    console.error(`[ERROR HANDLER] Method: ${req.method}`);
    console.error(`[ERROR HANDLER] Path: ${req.path}`);
    if (err.stack) {
      console.error(`[ERROR HANDLER] Stack:`);
      console.error(err.stack);
    }
    console.error('');
  } else {
    console.error('Error:', {
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method,
    });
  }

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
