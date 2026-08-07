/**
 * Idempotency Utility
 *
 * Prevents duplicate operations using idempotency keys.
 * Protects against double-clicks, network retries, and client timeout retries.
 */

import crypto from 'crypto';
import mongoose from 'mongoose';
import AppError from './AppError.js';
import logger from '../logger/index.js';

// ======================================================
// IDEMPOTENCY KEY FORMAT
// ======================================================

/**
 * Generate idempotency key from request
 */
export const generateIdempotencyKey = (req) => {
  const key = req.headers['idempotency-key'];
  if (!key) return null;
  
  // Validate key format (should be UUID or similar)
  if (typeof key !== 'string' || key.length < 8 || key.length > 128) {
    throw new AppError('Invalid idempotency key format', 400, 'INVALID_IDEMPOTENCY_KEY');
  }
  
  return key;
};

/**
 * Create idempotency key for client
 */
export const createIdempotencyKey = () => {
  return crypto.randomBytes(32).toString('hex');
};

// ======================================================
// IDEMPOTENCY MIDDLEWARE
// ======================================================

/**
 * Idempotency middleware for create operations
 * Stores request/response pairs to prevent duplicates
 */
export const idempotencyMiddleware = (options = {}) => {
  const {
    expiryMs = 24 * 60 * 60 * 1000, // 24 hours
    enabledMethods = ['POST'],
  } = options;

  // In-memory cache (use Redis in production)
  const cache = new Map();

  return async (req, res, next) => {
    // Only apply to specified methods
    if (!enabledMethods.includes(req.method)) {
      return next();
    }

    // Check for idempotency key
    const idempotencyKey = generateIdempotencyKey(req);
    if (!idempotencyKey) {
      return next(); // No key provided, proceed normally
    }

    const cacheKey = `${req.user?.id || 'anonymous'}_${idempotencyKey}`;

    // Check if we've seen this key before
    const cached = cache.get(cacheKey);
    if (cached) {
      // Return cached response
      logger.info('Idempotency key reused', {
        key: idempotencyKey,
        path: req.path,
        userId: req.user?.id,
      });

      return res.status(cached.status).json(cached.body);
    }

    // Store original send function
    const originalSend = res.send;

    // Override send to cache response
    res.send = function (body) {
      // Cache the response
      cache.set(cacheKey, {
        status: res.statusCode,
        body: JSON.parse(body),
        timestamp: Date.now(),
      });

      // Set expiry
      setTimeout(() => {
        cache.delete(cacheKey);
      }, expiryMs);

      // Call original send
      return originalSend.call(this, body);
    };

    next();
  };
};

// ======================================================
// IDEMPOTENCY SERVICE
// ======================================================

/**
 * Idempotency Service for database-backed idempotency
 * Use this for critical operations like invoice creation
 */
class IdempotencyService {
  constructor() {
    // Use Redis in production
    this.cache = new Map();
  }

  /**
   * Check if request has been processed
   */
  async check(idempotencyKey, userId) {
    const cacheKey = `${userId}_${idempotencyKey}`;
    return this.cache.get(cacheKey) || null;
  }

  /**
   * Store response for idempotency key
   */
  async store(idempotencyKey, userId, response, expiryMs = 24 * 60 * 60 * 1000) {
    const cacheKey = `${userId}_${idempotencyKey}`;
    
    this.cache.set(cacheKey, {
      response,
      timestamp: Date.now(),
    });

    // Set expiry
    setTimeout(() => {
      this.cache.delete(cacheKey);
    }, expiryMs);
  }

  /**
   * Process request with idempotency
   */
  async process(idempotencyKey, userId, processor, options = {}) {
    const { expiryMs = 24 * 60 * 60 * 1000 } = options;

    // Check if already processed
    const cached = await this.check(idempotencyKey, userId);
    if (cached) {
      logger.info('Returning cached response', {
        key: idempotencyKey,
        userId,
      });
      return cached.response;
    }

    // Process request
    const response = await processor();

    // Store response
    await this.store(idempotencyKey, userId, response, expiryMs);

    return response;
  }
}

// ======================================================
// IDEMPOTENCY DECORATOR
// ======================================================

/**
 * Decorator for idempotent controller methods
 */
export const idempotent = (options = {}) => {
  const service = new IdempotencyService();
  
  return (target, propertyKey, descriptor) => {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args) {
      const req = args[0];
      const idempotencyKey = req.headers['idempotency-key'];

      if (!idempotencyKey) {
        // No key provided, proceed normally
        return originalMethod.apply(this, args);
      }

      // Process with idempotency
      return service.process(
        idempotencyKey,
        req.user?.id,
        () => originalMethod.apply(this, args),
        options
      );
    };

    return descriptor;
  };
};

// ======================================================
// IDEMPOTENCY VALIDATOR
// ======================================================

/**
 * Validate idempotency key
 */
export const validateIdempotencyKey = (req, res, next) => {
  const key = req.headers['idempotency-key'];

  if (!key) {
    return next(); // Optional for most requests
  }

  // Validate format
  if (typeof key !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Invalid idempotency key format',
      errorCode: 'INVALID_IDEMPOTENCY_KEY',
    });
  }

  if (key.length < 8 || key.length > 128) {
    return res.status(400).json({
      success: false,
      message: 'Idempotency key must be between 8 and 128 characters',
      errorCode: 'INVALID_IDEMPOTENCY_KEY',
    });
  }

  // Check for valid characters (alphanumeric, hyphen, underscore)
  const validPattern = /^[a-zA-Z0-9\-_]+$/;
  if (!validPattern.test(key)) {
    return res.status(400).json({
      success: false,
      message: 'Idempotency key contains invalid characters',
      errorCode: 'INVALID_IDEMPOTENCY_KEY',
    });
  }

  next();
};

// ======================================================
// EXPORT
// ======================================================

export default {
  generateIdempotencyKey,
  createIdempotencyKey,
  idempotencyMiddleware,
  IdempotencyService,
  idempotent,
  validateIdempotencyKey,
};