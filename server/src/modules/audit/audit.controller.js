/**
 * Audit Controller
 *
 * Handles audit API operations.
 * Provides audit log retrieval and analysis.
 *
 * @module controllers/audit
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import * as auditService from './audit.service.js';

// ======================================================
// LIST AUDIT LOGS
// ======================================================

/**
 * GET /api/v1/audit
 * Get audit logs with filters
 */
export const listAuditLogs = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const userRole = req.user.role;
  const { user, module, action, fromDate, toDate, limit = 50, skip = 0 } = req.query;

  const filters = {
    user,
    module,
    action,
    fromDate,
    toDate,
    limit: Math.min(parseInt(limit), 100),
    skip: parseInt(skip),
  };

  const result = await auditService.getAuditLogs(dealerId, userRole, filters);

  return ResponseBuilder.success(
    res,
    result,
    'Audit logs retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// GET AUDIT LOG DETAIL
// ======================================================

/**
 * GET /api/v1/audit/:id
 * Get complete audit event details
 */
export const getAuditDetail = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userRole = req.user.role;

  const detail = await auditService.getAuditLogDetail(id, dealerId, userRole);

  return ResponseBuilder.success(
    res,
    detail,
    'Audit log details retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// GET AUDIT SUMMARY
// ======================================================

/**
 * GET /api/v1/audit/summary
 * Get audit summary statistics
 */
export const getAuditSummary = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const userRole = req.user.role;
  const { fromDate, toDate, module } = req.query;

  const filters = { fromDate, toDate, module };

  const summary = await auditService.getAuditSummary(dealerId, userRole, filters);

  return ResponseBuilder.success(
    res,
    summary,
    'Audit summary retrieved successfully',
    HTTP_STATUS.OK
  );
});

export default {
  listAuditLogs,
  getAuditDetail,
  getAuditSummary,
};
