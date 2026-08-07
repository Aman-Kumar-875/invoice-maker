/**
 * Exports Controller
 *
 * Handles export API operations.
 * Manages background processing and file delivery.
 *
 * @module controllers/exports
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import * as exportsService from './exports.service.js';

// ======================================================
// EXPORT INVOICES
// ======================================================

/**
 * POST /api/v1/exports/invoices
 * Create invoice export job
 */
export const exportInvoices = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const userId = req.user._id;
  const { format, filters, columns } = req.body;

  // Validation
  if (!format || !['CSV', 'EXCEL', 'PDF'].includes(format)) {
    throw new AppError('Invalid format. Use CSV, EXCEL, or PDF', 400, 'INVALID_FORMAT');
  }

  const job = await exportsService.createInvoiceExport(dealerId, userId, {
    format,
    filters,
    columns,
  });

  return ResponseBuilder.success(
    res,
    job,
    'Invoice export job created successfully',
    HTTP_STATUS.ACCEPTED
  );
});

// ======================================================
// EXPORT PRODUCTS
// ======================================================

/**
 * POST /api/v1/exports/products
 * Create product export job
 */
export const exportProducts = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const userId = req.user._id;
  const { format, filters, columns } = req.body;

  if (!format || !['CSV', 'EXCEL', 'PDF'].includes(format)) {
    throw new AppError('Invalid format. Use CSV, EXCEL, or PDF', 400, 'INVALID_FORMAT');
  }

  const job = await exportsService.createProductExport(dealerId, userId, {
    format,
    filters,
    columns,
  });

  return ResponseBuilder.success(
    res,
    job,
    'Product export job created successfully',
    HTTP_STATUS.ACCEPTED
  );
});

// ======================================================
// EXPORT GST REPORT
// ======================================================

/**
 * POST /api/v1/exports/gst
 * Create GST report export job
 */
export const exportGst = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const userId = req.user._id;
  const { format, filters, columns } = req.body;

  if (!format || !['CSV', 'EXCEL', 'PDF'].includes(format)) {
    throw new AppError('Invalid format. Use CSV, EXCEL, or PDF', 400, 'INVALID_FORMAT');
  }

  const job = await exportsService.createGstExport(dealerId, userId, {
    format,
    filters,
    columns,
  });

  return ResponseBuilder.success(
    res,
    job,
    'GST report export job created successfully',
    HTTP_STATUS.ACCEPTED
  );
});

// ======================================================
// EXPORT SALES REGISTER
// ======================================================

/**
 * POST /api/v1/exports/sales-register
 * Create sales register export job
 */
export const exportSalesRegister = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const userId = req.user._id;
  const { format, filters, columns } = req.body;

  if (!format || !['CSV', 'EXCEL', 'PDF'].includes(format)) {
    throw new AppError('Invalid format. Use CSV, EXCEL, or PDF', 400, 'INVALID_FORMAT');
  }

  const job = await exportsService.createSalesRegisterExport(dealerId, userId, {
    format,
    filters,
    columns,
  });

  return ResponseBuilder.success(
    res,
    job,
    'Sales register export job created successfully',
    HTTP_STATUS.ACCEPTED
  );
});

// ======================================================
// GET EXPORT STATUS
// ======================================================

/**
 * GET /api/v1/exports/status/:jobId
 * Get export job status
 */
export const getExportStatus = asyncHandler(async (req, res, next) => {
  const { jobId } = req.params;
  const dealerId = req.user.dealerId;

  const status = await exportsService.getExportJobStatus(jobId, dealerId);

  return ResponseBuilder.success(
    res,
    status,
    'Export job status retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// GET EXPORT HISTORY
// ======================================================

/**
 * GET /api/v1/exports/history
 * Get export history
 */
export const getExportHistory = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { type, format, status, limit = 20, skip = 0 } = req.query;

  const history = await exportsService.getExportHistory(dealerId, {
    type,
    format,
    status,
    limit: Math.min(parseInt(limit), 100),
    skip: parseInt(skip),
  });

  return ResponseBuilder.success(
    res,
    history,
    'Export history retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// DOWNLOAD EXPORT FILE
// ======================================================

/**
 * GET /api/v1/exports/download/:jobId
 * Download export file
 */
export const downloadExport = asyncHandler(async (req, res, next) => {
  const { jobId } = req.params;
  const dealerId = req.user.dealerId;

  const job = await exportsService.getExportJobStatus(jobId, dealerId);

  if (job.status !== 'COMPLETED') {
    throw new AppError(
      `Export not ready. Current status: ${job.status}`,
      400,
      'EXPORT_NOT_READY'
    );
  }

  // Set response headers for file download
  const filename = `${job.type}_${jobId}.${job.format.toLowerCase()}`;
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  // In production, stream file from storage
  res.send(`File: ${filename}`);

  logger.info('Export file downloaded', {
    jobId,
    dealerId,
  });
});

export default {
  exportInvoices,
  exportProducts,
  exportGst,
  exportSalesRegister,
  getExportStatus,
  getExportHistory,
  downloadExport,
};
