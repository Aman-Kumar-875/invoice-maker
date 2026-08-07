/**
 * Exports Routes
 *
 * Defines all export API endpoints.
 *
 * @module routes/exports
 */

import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as exportsController from './exports.controller.js';

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authenticate);

// ======================================================
// EXPORT ENDPOINTS
// ======================================================

/**
 * @route   POST /api/v1/exports/invoices
 * @desc    Create invoice export job
 * @body    { format: 'CSV|EXCEL|PDF', filters: {}, columns: [] }
 * @access  Dealer Admin
 * @permission invoice:export
 */
router.post(
  '/invoices',
  authorize('invoice:export', 'invoice:view_all'),
  exportsController.exportInvoices
);

/**
 * @route   POST /api/v1/exports/products
 * @desc    Create product export job
 * @body    { format: 'CSV|EXCEL|PDF', filters: {}, columns: [] }
 * @access  Dealer Admin
 * @permission report:export_data
 */
router.post(
  '/products',
  authorize('report:export_data', 'invoice:view_all'),
  exportsController.exportProducts
);

/**
 * @route   POST /api/v1/exports/gst
 * @desc    Create GST report export job
 * @body    { format: 'CSV|EXCEL|PDF', filters: {}, columns: [] }
 * @access  Dealer Admin
 * @permission report:export_data
 */
router.post(
  '/gst',
  authorize('report:export_data', 'invoice:view_all'),
  exportsController.exportGst
);

/**
 * @route   POST /api/v1/exports/sales-register
 * @desc    Create sales register export job
 * @body    { format: 'CSV|EXCEL|PDF', filters: {}, columns: [] }
 * @access  Dealer Admin
 * @permission report:export_data
 */
router.post(
  '/sales-register',
  authorize('report:export_data', 'invoice:view_all'),
  exportsController.exportSalesRegister
);

/**
 * @route   GET /api/v1/exports/status/:jobId
 * @desc    Get export job status
 * @access  Dealer Admin
 */
router.get('/status/:jobId', exportsController.getExportStatus);

/**
 * @route   GET /api/v1/exports/history
 * @desc    Get export history
 * @query   type, format, status, limit, skip
 * @access  Dealer Admin
 */
router.get('/history', exportsController.getExportHistory);

/**
 * @route   GET /api/v1/exports/download/:jobId
 * @desc    Download export file
 * @access  Dealer Admin
 */
router.get('/download/:jobId', exportsController.downloadExport);

export default router;
