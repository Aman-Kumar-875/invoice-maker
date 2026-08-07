import { ValidationError } from '../utils/AppError.js';

/**
 * Middleware factory to validate request data against a Zod schema.
 * @param {import('zod').ZodSchema} schema - The Zod schema
 * @param {'body'|'query'|'params'} source - Request property to validate
 */
export const validate = (schema, source = 'body') => {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (error) {
      if (error.errors) {
        const details = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
          code: e.code,
        }));
        return next(new ValidationError('Validation failed', details));
      }
      next(error);
    }
  };
};

/**
 * Validate query parameters for pagination.
 */
export const validatePagination = (req, _res, next) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  req.pagination = { page, limit, skip };
  req.query.page = page;
  req.query.limit = limit;
  next();
};

/**
 * Validate uploaded files exist.
 * @param {string[]} fieldNames - Required file field names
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