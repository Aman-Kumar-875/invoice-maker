/**
 * Global Error Handler Middleware
 *
 * Provides standardized error responses across the application.
 * Never exposes sensitive information in production.
 */

import config from '../config/index.js';
import logger from '../logger/index.js';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../constants/index.js';
import ResponseBuilder from '../utils/ResponseBuilder.js';
import AppError from '../utils/AppError.js';

// ======================================================
// ERROR RESPONSE FORMATTER
// ======================================================

const formatErrorResponse = (res, error) => {
  // Default error structure
  const errorResponse = {
    success: false,
    message: error.message || MESSAGES.INTERNAL_SERVER_ERROR,
    errorCode: error.errorCode || ERROR_CODES.INTERNAL_ERROR,
    timestamp: new Date().toISOString(),
    requestId: res.locals.requestId || null,
  };

  // Include stack trace only in development
  if (config.env === 'development' && error.stack) {
    errorResponse.stack = error.stack;
  }

  // Include validation errors if present
  if (error.details) {
    errorResponse.errors = error.details;
  }

  return errorResponse;
};

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================

export const errorHandler = (err, req, res, next) => {
  const { requestId } = req;
  // Set request ID for tracking
  res.locals.requestId = requestId;

  // Log error details
  const errorContext = {
    requestId,
    method: req.method,
    path: req.path,
    ip: req.ip,
    userId: req.user?.id || null,
    dealerId: req.user?.dealerId || null,
    error: err.message,
    stack: config.env === 'development' ? err.stack : undefined,
  };

  // Determine HTTP status code
  let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let errorCode = ERROR_CODES.INTERNAL_ERROR;

  // Handle AppError (custom application errors)
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    errorCode = err.errorCode;
    
    // Log application errors as warnings
    logger.warn('Application error', errorContext);
  } 
  // Handle validation errors
  else if (err.name === 'ValidationError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    errorCode = ERROR_CODES.VALIDATION_ERROR;
    
    // Extract validation details
    const details = [];
    for (const [field, messages] of Object.entries(err.errors || err.inner?.errors || {})) {
      details.push({
        field,
        message: messages.message || messages,
      });
    }
    
    errorContext.validationErrors = details;
    logger.warn('Validation error', errorContext);
  }
  // Handle MongoDB duplicate key error
  else if (err.code === 11000) {
    statusCode = HTTP_STATUS.CONFLICT;
    errorCode = ERROR_CODES.DUPLICATE_ENTRY;
    
    // Extract duplicate field
    const field = Object.keys(err.keyPattern || {})[0];
    errorContext.duplicateField = field;
    
    logger.warn('Duplicate entry', errorContext);
  }
  // Handle MongoDB cast error (invalid ID)
  else if (err.name === 'CastError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    errorCode = ERROR_CODES.INVALID_ID;
    
    logger.warn('Invalid ID format', errorContext);
  }
  // Handle JWT errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    errorCode = ERROR_CODES.INVALID_TOKEN;
    
    logger.warn('JWT error', errorContext);
  }
  else if (err.name === 'TokenExpiredError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    errorCode = ERROR_CODES.TOKEN_EXPIRED;
    
    logger.warn('Token expired', errorContext);
  }
  // Handle rate limit errors
  else if (err.code === 'RATE_LIMIT_EXCEEDED' || err.status === 429) {
    statusCode = HTTP_STATUS.TOO_MANY_REQUESTS;
    errorCode = ERROR_CODES.RATE_LIMIT_EXCEEDED;
    
    logger.warn('Rate limit exceeded', errorContext);
  }
  // Handle file upload errors
  else if (err.code === 'LIMIT_FILE_SIZE' || err.code === 'LIMIT_FILE_COUNT') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    errorCode = ERROR_CODES.FILE_UPLOAD_ERROR;
    
    logger.warn('File upload error', errorContext);
  }
  // Handle all other errors
  else {
    logger.error('Unhandled error', errorContext);
  }

  // Build standardized error response
  const errorResponse = {
    success: false,
    message: err.message || MESSAGES.INTERNAL_SERVER_ERROR,
    errorCode,
    timestamp: new Date().toISOString(),
    requestId,
  };

  // Add validation errors if present
  if (err.details) {
    errorResponse.errors = err.details;
  }

  // Include stack trace only in development
  if (config.env === 'development' && err.stack) {
    errorResponse.stack = err.stack;
  }

  // Send response
  return res.status(statusCode).json(errorResponse);
};

// ======================================================
// 404 NOT FOUND HANDLER
// ======================================================

export const notFoundHandler = (req, res, next) => {
  const error = new AppError(
    MESSAGES.ROUTE_NOT_FOUND,
    HTTP_STATUS.NOT_FOUND,
    ERROR_CODES.ROUTE_NOT_FOUND
  );
  next(error);
};

// ======================================================
// ASYNC ERROR HANDLER WRAPPER
// ======================================================

export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// ======================================================
// EXPORT
// ======================================================

export default errorHandler;