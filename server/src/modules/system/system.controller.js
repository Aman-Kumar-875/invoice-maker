/**
 * System Controller
 *
 * Handles system API operations.
 * Provides health checks and metrics.
 *
 * @module controllers/system
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import logger from '../../logger/index.js';
import * as systemService from './system.service.js';

// ======================================================
// HEALTH CHECK
// ======================================================

/**
 * GET /api/v1/system/health
 * Get system health status (Public)
 */
export const getHealth = asyncHandler(async (req, res, next) => {
  const health = await systemService.getHealth();

  const statusCode = health.status === 'UP' ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE;

  return ResponseBuilder.success(
    res,
    health,
    'System health check completed',
    statusCode
  );
});

// ======================================================
// SYSTEM METRICS
// ======================================================

/**
 * GET /api/v1/system/metrics
 * Get detailed system metrics (Admin only)
 */
export const getMetrics = asyncHandler(async (req, res, next) => {
  const metrics = await systemService.getMetrics();

  return ResponseBuilder.success(
    res,
    metrics,
    'System metrics retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// VERSION INFO
// ======================================================

/**
 * GET /api/v1/system/version
 * Get application version (Public)
 */
export const getVersion = asyncHandler(async (req, res, next) => {
  const version = systemService.getVersion();

  return ResponseBuilder.success(
    res,
    version,
    'Version information retrieved successfully',
    HTTP_STATUS.OK
  );
});

export default {
  getHealth,
  getMetrics,
  getVersion,
};
