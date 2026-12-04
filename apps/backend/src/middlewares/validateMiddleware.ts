import { Request, Response, NextFunction } from 'express';
import { ZodTypeAny, ZodError } from 'zod';

export const validate = (schema: ZodTypeAny | { body?: ZodTypeAny; query?: ZodTypeAny; params?: ZodTypeAny }) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if ('parse' in schema) {
        // Legacy: if it's a direct Zod schema, assume it's for req.body
        req.body = schema.parse(req.body);
      } else {
        if (schema.body) {
          req.body = schema.body.parse(req.body);
        }
        if (schema.query) {
          req.query = schema.query.parse(req.query) as any;
        }
        if (schema.params) {
          req.params = schema.params.parse(req.params) as any;
        }
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = (error as any).issues.map((err: any) => ({
          path: err.path.join('.'),
          message: err.message
        }));
        return res.status(400).json({ error: 'Validation failed', details: errors });
      }
      next(error);
    }
  };
};
