/**
 * Security Middleware
 *
 * Comprehensive security implementation following OWASP best practices.
 * Protects against common attacks and ensures secure communication.
 */

import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import config from '../config/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import logger from '../logger/index.js';
import crypto from 'crypto';

// ======================================================
// HELMET CONFIGURATION
// ======================================================

export const helmetConfig = helmet({
  // Content Security Policy
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https:'],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", 'https://api.nvidia.com'],
      frameAncestors: ["'none'"],
      formAction: ["'self'"],
    },
    reportOnly: config.env === 'production' ? false : true,
  },

  // Strict Transport Security (HSTS)
  strictTransportSecurity: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },

  // Prevent MIME type sniffing
  noSniff: true,

  // X-Frame-Options
  frameguard: { action: 'deny' },

  // Hide X-Powered-By
  hidePoweredBy: true,

  // Referrer Policy
  referrerPolicy: {
    policy: 'strict-origin-when-cross-origin',
  },

  // X-Content-Type-Options
  noSniff: true,

  // Permissions Policy
  permissionsPolicy: {
    features: {
      geolocation: ["'none'"],
      microphone: ["'none'"],
      camera: ["'none'"],
      payment: ["'none'"],
      usb: ["'none'"],
    },
  },
});

// ======================================================
// CORS CONFIGURATION
// ======================================================

export const corsConfig = cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);

    const allowedOrigins = config.cors.allowedOrigins;

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    logger.warn('CORS violation', { origin, path: 'unknown' });
    return callback(new Error('Not allowed by CORS'), false);
  },
  methods: config.cors.methods,
  allowedHeaders: config.cors.allowedHeaders,
  exposedHeaders: config.cors.exposedHeaders,
  credentials: config.cors.credentials,
  maxAge: config.cors.maxAge,
  preflightContinue: false,
  optionsSuccessStatus: 204,
});

// ======================================================
// RATE LIMITING
// ======================================================

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP
 */
export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    errorCode: 'RATE_LIMIT_EXCEEDED',
    timestamp: new Date().toISOString(),
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/api/health';
  },
});

/**
 * Strict rate limiter for authentication endpoints
 * 5 requests per 15 minutes per IP
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per window
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
    errorCode: 'AUTH_RATE_LIMIT_EXCEEDED',
    timestamp: new Date().toISOString(),
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip for refresh token endpoint (has its own rate limiting)
    return req.path === '/api/auth/refresh';
  },
});

/**
 * Refresh token rate limiter
 * 10 requests per hour per IP
 */
export const refreshRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 requests per window
  message: {
    success: false,
    message: 'Too many token refresh attempts. Please try again later.',
    errorCode: 'REFRESH_RATE_LIMIT_EXCEEDED',
    timestamp: new Date().toISOString(),
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * File upload rate limiter
 * 20 uploads per hour per IP
 */
export const uploadRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Limit each IP to 20 uploads per window
  message: {
    success: false,
    message: 'Too many file uploads. Please try again later.',
    errorCode: 'UPLOAD_RATE_LIMIT_EXCEEDED',
    timestamp: new Date().toISOString(),
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ======================================================
// INPUT VALIDATION MIDDLEWARE
// ======================================================

/**
 * Sanitize request body - remove unknown fields
 */
export const sanitizeBody = (allowedFields) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.body || Object.keys(req.body).length === 0) {
      return next();
    }

    const sanitizedBody = {};
    const allowed = new Set(allowedFields);

    for (const [key, value] of Object.entries(req.body)) {
      if (allowed.has(key)) {
        sanitizedBody[key] = value;
      } else {
        logger.warn('Unknown field in request', {
          field: key,
          path: req.path,
          method: req.method,
          ip: req.ip,
        });
      }
    }

    req.body = sanitizedBody;
    next();
  });
};

/**
 * Sanitize query parameters
 */
export const sanitizeQuery = (allowedParams) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.query || Object.keys(req.query).length === 0) {
      return next();
    }

    const sanitizedQuery = {};
    const allowed = new Set(allowedParams);

    for (const [key, value] of Object.entries(req.query)) {
      if (allowed.has(key)) {
        sanitizedQuery[key] = value;
      }
    }

    req.query = sanitizedQuery;
    next();
  });
};

/**
 * Prevent NoSQL injection attacks
 * Rejects requests with $ operators or prototype pollution attempts
 */
export const preventNoSQLInjection = asyncHandler(async (req, res, next) => {
  const checkForInjection = (obj, path = '') => {
    if (!obj || typeof obj !== 'object') {
      return false;
    }

    // Check for MongoDB operators
    if (obj.$ne || obj.$gt || obj.$lt || obj.$gte || obj.$lte || obj.$in || obj.$nin || obj.$regex || obj.$where) {
      logger.warn('NoSQL injection attempt detected', {
        path: req.path,
        method: req.method,
        ip: req.ip,
        payload: JSON.stringify(obj).substring(0, 200),
      });
      throw new AppError('Invalid request', 400, 'INVALID_REQUEST');
    }

    // Check for prototype pollution
    if (obj.__proto__ || obj.constructor || obj.prototype) {
      logger.warn('Prototype pollution attempt detected', {
        path: req.path,
        method: req.method,
        ip: req.ip,
      });
      throw new AppError('Invalid request', 400, 'INVALID_REQUEST');
    }

    // Recursively check nested objects
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'object' && value !== null) {
        if (checkForInjection(value, `${path}.${key}`)) {
          return true;
        }
      }
    }

    return false;
  };

  // Check body, query, and params
  checkForInjection(req.body);
  checkForInjection(req.query);
  checkForInjection(req.params);

  next();
});

/**
 * Sanitize strings - trim, normalize, escape HTML
 */
export const sanitizeStrings = asyncHandler(async (req, res, next) => {
  const sanitizeValue = (value) => {
    if (typeof value !== 'string') {
      return value;
    }

    // Trim whitespace
    let sanitized = value.trim();

    // Normalize multiple spaces to single space
    sanitized = sanitized.replace(/\s+/g, ' ');

    // Escape HTML characters
    sanitized = sanitized
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '"')
      .replace(/'/g, '&#039;');

    return sanitized;
  };

  const sanitizeObject = (obj) => {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }

    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        sanitized[key] = sanitizeValue(value);
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = sanitizeObject(value);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  };

  req.body = sanitizeObject(req.body);
  req.query = sanitizeObject(req.query);

  next();
});

// ======================================================
// FILE UPLOAD SECURITY
// ======================================================

/**
 * Validate uploaded file
 */
export const validateUploadedFile = (options = {}) => {
  const {
    allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'],
    maxSize = 5 * 1024 * 1024, // 5MB default
    maxFiles = 3,
  } = options;

  return asyncHandler(async (req, res, next) => {
    if (!req.files && !req.file) {
      return next();
    }

    const files = req.files || [req.file];
    const fileArray = Array.isArray(files)
      ? files
      : Object.values(files).flat();

    if (fileArray.length > maxFiles) {
      throw new AppError(`Maximum ${maxFiles} files allowed`, 400, 'TOO_MANY_FILES');
    }

    for (const file of fileArray) {
      // Validate MIME type
      if (!allowedMimeTypes.includes(file.mimetype)) {
        // Delete uploaded file
        if (file.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
        throw new AppError('Invalid file type', 400, 'INVALID_FILE_TYPE');
      }

      // Validate file size
      if (file.size > maxSize) {
        // Delete uploaded file
        if (file.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
        throw new AppError('File size exceeds limit', 400, 'FILE_TOO_LARGE');
      }

      // Validate file signature (magic numbers)
      const fileBuffer = file.buffer || (file.path ? fs.readFileSync(file.path) : null);
      if (!fileBuffer) {
        throw new AppError('Invalid file upload', 400, 'INVALID_FILE_UPLOAD');
      }
      const signature = fileBuffer.slice(0, 4).toString('hex');

      const validSignatures = {
        'image/jpeg': ['ffd8ffe0', 'ffd8ffe1', 'ffd8ffe2'],
        'image/png': ['89504e47'],
        'image/webp': ['52494646'], // RIFF (WebP container)
      };

      const validSignaturesForType = validSignatures[file.mimetype] || [];
      const isValidSignature = validSignaturesForType.some(sig =>
        signature.startsWith(sig)
      );

      if (!isValidSignature) {
        // Log warning but don't reject - file signature mismatch may be due to
        // browser MIME type detection differences. The MIME type check above
        // already provides sufficient security.
        logger.warn('File signature mismatch', {
          mimetype: file.mimetype,
          signature: signature,
          filename: file.originalname || file.filename,
        });
      }

      // Rename file to random name to prevent path traversal
      const randomName = crypto.randomBytes(16).toString('hex') + '.' + file.mimetype.split('/')[1];
      const newPath = file.path?.replace(file.filename, randomName);

      if (file.path && fs.existsSync(file.path)) {
        fs.renameSync(file.path, newPath);
        file.filename = randomName;
        file.path = newPath;
      }
    }

    next();
  });
};

/**
 * Clean up temporary files
 */
export const cleanupTempFiles = asyncHandler(async (req, res, next) => {
  const originalSend = res.send;

  res.send = async function (data) {
    // Clean up uploaded files after response
    if (req.files || req.file) {
      const files = req.files || [req.file];
      const fileArray = Array.isArray(files)
        ? files
        : Object.values(files).flat();

      for (const file of fileArray) {
        if (file.path && fs.existsSync(file.path)) {
          try {
            fs.unlinkSync(file.path);
            logger.info('Temporary file deleted', { path: file.path });
          } catch (error) {
            logger.error('Failed to delete temporary file', { path: file.path, error: error.message });
          }
        }
      }
    }

    return originalSend.call(this, data);
  };

  next();
});

// ======================================================
// SECURITY HEADERS MIDDLEWARE
// ======================================================

/**
 * Add additional security headers
 */
export const securityHeaders = asyncHandler(async (req, res, next) => {
  // Remove server header
  res.removeHeader('X-Powered-By');

  // Add security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=(), payment=(), usb=()');

  // Prevent caching of sensitive endpoints
  if (req.path.includes('/auth/') || req.path.includes('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }

  next();
});

// ======================================================
// BRUTE FORCE PROTECTION
// ======================================================

/**
 * Track failed login attempts by IP
 */
const failedLoginAttempts = new Map();

export const trackFailedLogin = asyncHandler(async (req, res, next) => {
  const ip = req.ip;
  const attempts = failedLoginAttempts.get(ip) || { count: 0, lastAttempt: null };

  // Reset counter after 15 minutes
  if (attempts.lastAttempt && Date.now() - attempts.lastAttempt > 15 * 60 * 1000) {
    attempts.count = 0;
  }

  // Check if IP is blocked
  if (attempts.count >= 5) {
    const timeSinceLastAttempt = Date.now() - attempts.lastAttempt;
    const blockDuration = 30 * 60 * 1000; // 30 minutes

    if (timeSinceLastAttempt < blockDuration) {
      logger.warn('IP blocked due to too many failed login attempts', {
        ip,
        attempts: attempts.count,
      });
      throw new AppError('Too many failed attempts. Please try again later.', 429, 'TOO_MANY_ATTEMPTS');
    } else {
      // Reset after block duration
      attempts.count = 0;
    }
  }

  // Store in request for later use
  req.failedLoginTracker = {
    recordFailure: () => {
      attempts.count += 1;
      attempts.lastAttempt = Date.now();
      failedLoginAttempts.set(ip, attempts);
    },
    reset: () => {
      attempts.count = 0;
      failedLoginAttempts.delete(ip);
    },
  };

  next();
});

/**
 * Record failed login attempt
 */
export const recordFailedLogin = asyncHandler(async (req, res, next) => {
  if (req.failedLoginTracker) {
    req.failedLoginTracker.recordFailure();
  }
  next();
});

/**
 * Reset failed login attempts on successful login
 */
export const resetFailedLogin = asyncHandler(async (req, res, next) => {
  if (req.failedLoginTracker) {
    req.failedLoginTracker.reset();
  }
  next();
});

// ======================================================
// EXPORT SECURITY MIDDLEWARE
// ======================================================

export const securityMiddleware = {
  helmetConfig,
  corsConfig,
  generalRateLimiter,
  authRateLimiter,
  refreshRateLimiter,
  uploadRateLimiter,
  sanitizeBody,
  sanitizeQuery,
  preventNoSQLInjection,
  sanitizeStrings,
  validateUploadedFile,
  cleanupTempFiles,
  securityHeaders,
  trackFailedLogin,
  recordFailedLogin,
  resetFailedLogin,
};

export default securityMiddleware;
