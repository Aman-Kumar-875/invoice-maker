/**
 * Audit Routes
 *
 * Defines all audit API endpoints.
 *
 * @module routes/audit
 */

import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as auditController from './audit.controller.js';

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authenticate);

// ======================================================
// AUDIT ENDPOINTS
// ======================================================

/**
 * @route   GET /api/v1/audit
 * @desc    Get audit logs
 * @query   user, module, action, fromDate, toDate, limit, skip
 * @access  Dealer Admin
 * @permission settings:view_audit
 */
router.get(
  '/',
  authorize('settings:view_audit', 'invoice:view_all'),
  auditController.listAuditLogs
);

/**
 * @route   GET /api/v1/audit/summary
 * @desc    Get audit summary statistics
 * @query   fromDate, toDate, module
 * @access  Dealer Admin
 * @permission settings:view_audit
 */
router.get(
  '/summary',
  authorize('settings:view_audit', 'invoice:view_all'),
  auditController.getAuditSummary
);

/**
 * @route   GET /api/v1/audit/:id
 * @desc    Get complete audit event
 * @access  Dealer Admin
 * @permission settings:view_audit
 */
router.get(
  '/:id',
  authorize('settings:view_audit', 'invoice:view_all'),
  auditController.getAuditDetail
);

export default router;
