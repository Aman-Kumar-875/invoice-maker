import { HTTP_STATUS } from '../constants/index.js';

class ResponseBuilder {
  static success(res, data = null, message = 'Success', statusCode = HTTP_STATUS.OK) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  static created(res, data = null, message = 'Created successfully') {
    return ResponseBuilder.success(res, data, message, HTTP_STATUS.CREATED);
  }

  static paginated(res, data = [], pagination, message = 'Success') {
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message,
      data,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: pagination.totalPages,
        hasNextPage: pagination.hasNextPage,
        hasPrevPage: pagination.hasPrevPage,
      },
      timestamp: new Date().toISOString(),
    });
  }

  static noContent(res, message = 'No content') {
    return res.status(HTTP_STATUS.NO_CONTENT).json({
      success: true,
      message,
      data: null,
      timestamp: new Date().toISOString(),
    });
  }

  static error(res, message = 'Internal server error', statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, errorCode = 'INTERNAL_ERROR', details = null) {
    const response = {
      success: false,
      message,
      errorCode,
      timestamp: new Date().toISOString(),
    };

    if (details) {
      response.details = details;
    }

    return res.status(statusCode).json(response);
  }

  static validationError(res, errors = [], message = 'Validation failed') {
    return res.status(HTTP_STATUS.UNPROCESSABLE).json({
      success: false,
      message,
      errorCode: 'VALIDATION_ERROR',
      errors: Array.isArray(errors) ? errors : [errors],
      timestamp: new Date().toISOString(),
    });
  }

  static unauthorized(res, message = 'Unauthorized') {
    return ResponseBuilder.error(res, message, HTTP_STATUS.UNAUTHORIZED, 'AUTHENTICATION_ERROR');
  }

  static forbidden(res, message = 'Forbidden') {
    return ResponseBuilder.error(res, message, HTTP_STATUS.FORBIDDEN, 'AUTHORIZATION_ERROR');
  }

  static notFound(res, message = 'Resource not found') {
    return ResponseBuilder.error(res, message, HTTP_STATUS.NOT_FOUND, 'NOT_FOUND');
  }

  static conflict(res, message = 'Resource already exists') {
    return ResponseBuilder.error(res, message, HTTP_STATUS.CONFLICT, 'CONFLICT');
  }
}

export default ResponseBuilder;