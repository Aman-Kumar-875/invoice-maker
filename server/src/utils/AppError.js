import { HTTP_STATUS, ERROR_CODES } from '../constants/index.js';

class AppError extends Error {
  constructor(message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, errorCode = ERROR_CODES.INTERNAL_ERROR) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation failed', details = null) {
    super(message, HTTP_STATUS.UNPROCESSABLE, ERROR_CODES.VALIDATION_ERROR);
    this.details = details;
  }
}

export class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Insufficient permissions') {
    super(message, HTTP_STATUS.FORBIDDEN, ERROR_CODES.AUTHORIZATION_ERROR);
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, HTTP_STATUS.CONFLICT, ERROR_CODES.CONFLICT);
  }
}

export class FileUploadError extends AppError {
  constructor(message = 'File upload failed') {
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.FILE_UPLOAD_ERROR);
  }
}

export class AiExtractionError extends AppError {
  constructor(message = 'AI extraction failed') {
    super(message, HTTP_STATUS.UNPROCESSABLE, ERROR_CODES.AI_EXTRACTION_ERROR);
  }
}

export class ThirdPartyError extends AppError {
  constructor(message = 'External service error', statusCode = HTTP_STATUS.SERVICE_UNAVAILABLE) {
    super(message, statusCode, ERROR_CODES.THIRD_PARTY_ERROR);
  }
}

export { AppError };
export default AppError;