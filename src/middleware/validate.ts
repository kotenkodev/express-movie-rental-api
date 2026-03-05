import { NextFunction, Request, RequestHandler, Response } from 'express';

type ValidationResult = {
  error?: {
    details?: Array<{ message?: string }>;
  };
};

type Validator<T = unknown> = (payload: T) => ValidationResult;

function validate<T = unknown>(validator: Validator<T>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = validator(req.body as T);
    if (error) {
      const message = error.details?.[0]?.message ?? 'Validation failed.';
      return res.status(400).json({ error: message });
    }

    return next();
  };
}

export default validate;
