import { ValidationError } from './errorHandler.js';

/**
 * Middleware to validate request body/data against a Zod schema.
 * @param {import('zod').ZodSchema} schema - The Zod schema to validate against
 * @param {'body'|'query'|'params'} source - The request property to validate
 */
export const validate = (schema, source = 'body') => {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (error) {
      if (error.errors) {
        const messages = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return next(new ValidationError(messages.map((m) => `${m.field}: ${m.message}`).join('; ')));
      }
      next(error);
    }
  };
};

/**
 * Middleware to validate uploaded files exist.
 */
export const validateFiles = (fieldNames) => {
  return (req, _res, next) => {
    const missing = [];

    for (const field of fieldNames) {
      if (req.files?.[field]?.[0]) continue;
      if (req.file && req.file.fieldname === field) continue;
      missing.push(field);
    }

    if (missing.length > 0) {
      return next(new ValidationError(`Required files: ${missing.join(', ')}`));
    }

    next();
  };
};