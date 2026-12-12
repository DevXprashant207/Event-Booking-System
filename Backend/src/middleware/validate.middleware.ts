/** Request validation middleware using Zod schemas for body/params/query. */
import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';

export const validate =
  (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    }) as { body?: unknown; params?: unknown; query?: unknown };
    // Replace request fields with parsed values so downstream code uses normalized data.
    if (parsed.body !== undefined) req.body = parsed.body;
    if (parsed.params !== undefined) req.params = parsed.params as Request['params'];
    if (parsed.query !== undefined) req.query = parsed.query as Request['query'];
    next();
  };
