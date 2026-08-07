/**
 * Invoice Controller
 *
 * Handles all invoice management operations.
 * Includes draft management, generation, cancellation, and lifecycle operations.
 *
 * @module controllers/invoice
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Invoice from '../../models/Invoice.js';
import AuditLog from '../../models/AuditLog.js';
import * as invoiceService from './invoice.service.js';

// ======================================================
// INVOICE LISTING
// ======================================================

/**
 * GET /api/v1/invoices
 * List invoices with advanced filtering and pagination
 */
export const listInvoices = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const userId = req.user.id;
  const userRole = req.user.role;

  const result = await invoiceService.listInvoices(dealerId, userId, userRole, req.query);

  return ResponseBuilder.paginated(
    res,
    result.data,
    result.meta.page,
    result.meta.limit,
    result.meta.total,
    'Invoices retrieved successfully',
    HTTP_STATUS.OK,
    result.meta
  );
});

// ======================================================
// GET SINGLE INVOICE
// ======================================================

/**
 * GET /api/v1/invoices/:id
 * Retrieve complete invoice with all details
 */
export const getInvoice = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;
  const userRole = req.user.role;

  const invoice = await invoiceService.getInvoiceById(id, dealerId, userId, userRole);

  return ResponseBuilder.success(
    res,
    invoice,
    'Invoice retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// CREATE DRAFT INVOICE
// ======================================================

/**
 * POST /api/v1/invoices
 * Create a new draft invoice
 */
export const createDraft = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  const invoice = await invoiceService.createDraftInvoice(req.body, dealerId, userId);

  return ResponseBuilder.success(
    res,
    invoice,
    'Draft invoice created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// UPDATE DRAFT INVOICE
// ======================================================

/**
 * PUT /api/v1/invoices/:id
 * Update a draft invoice
 */
export const updateDraft = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;
  const userRole = req.user.role;

  const invoice = await invoiceService.updateDraftInvoice(
    id,
    req.body,
    dealerId,
    userId,
    userRole
  );

  return ResponseBuilder.success(
    res,
    invoice,
    'Draft invoice updated successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// DELETE DRAFT INVOICE
// ======================================================

/**
 * DELETE /api/v1/invoices/:id
 * Soft delete a draft invoice
 */
export const deleteDraft = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;
  const userRole = req.user.role;

  const invoice = await invoiceService.deleteDraftInvoice(id, dealerId, userId, userRole);

  return ResponseBuilder.success(
    res,
    invoice,
    'Draft invoice deleted successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// DUPLICATE INVOICE
// ======================================================

/**
 * POST /api/v1/invoices/:id/duplicate
 * Create a duplicate of an invoice as draft
 */
export const duplicateDraft = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;
  const userRole = req.user.role;

  const invoice = await invoiceService.duplicateInvoice(id, dealerId, userId, userRole);

  return ResponseBuilder.success(
    res,
    invoice,
    'Invoice duplicated successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GENERATE INVOICE
// ======================================================

/**
 * POST /api/v1/invoices/:id/generate
 * Generate an invoice (DRAFT -> GENERATED)
 * Complete workflow: validate, get counter, generate number, calculate taxes, save
 */
export const generateInvoice = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;
  const userRole = req.user.role;

  const result = await invoiceService.generateInvoice(id, dealerId, userId, userRole);

  return ResponseBuilder.success(
    res,
    result,
    'Invoice generated successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// CANCEL INVOICE
// ======================================================

/**
 * POST /api/v1/invoices/:id/cancel
 * Cancel a generated invoice
 * Only Dealer Admin allowed
 */
export const cancelInvoice = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  // Check if user is Dealer Admin
  if (req.user.role !== 'dealer_admin') {
    throw new AppError('Only Dealer Admin can cancel invoices', 403, 'PERMISSION_DENIED');
  }

  const invoice = await invoiceService.cancelInvoice(id, reason, dealerId, userId);

  return ResponseBuilder.success(
    res,
    invoice,
    'Invoice cancelled successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// VOID INVOICE
// ======================================================

/**
 * POST /api/v1/invoices/:id/void
 * Void an invoice (Future implementation)
 */
export const voidInvoice = asyncHandler(async (req, res, next) => {
  throw new AppError('Void operation is not yet supported', 501, 'NOT_IMPLEMENTED');
});

// ======================================================
// SEARCH INVOICES
// ======================================================

/**
 * GET /api/v1/invoices/search
 * Advanced search across multiple fields
 */
export const searchInvoices = asyncHandler(async (req, res, next) => {
  const { q, status, paymentStatus } = req.query;
  const dealerId = req.user.dealerId;

  if (!q || q.trim().length < 2) {
    throw new AppError('Search query must be at least 2 characters', 400, 'VALIDATION_ERROR');
  }

  const results = await invoiceService.searchInvoices(dealerId, q.trim(), {
    status,
    paymentStatus,
  });

  return ResponseBuilder.success(
    res,
    results,
    'Search completed successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// GET INVOICE TIMELINE/AUDIT
// ======================================================

/**
 * GET /api/v1/invoices/:id/timeline
 * Get complete lifecycle timeline for an invoice
 */
export const getInvoiceTimeline = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;
  const userRole = req.user.role;

  // Verify access to invoice
  const invoice = await invoiceService.getInvoiceById(id, dealerId, userId, userRole);

  // Get audit logs for this invoice
  const timeline = await AuditLog.find({
    entityType: 'INVOICE',
    entityId: id,
    dealer: dealerId,
  })
    .populate('user', 'firstName lastName email')
    .sort({ timestamp: -1 })
    .lean();

  const events = timeline.map((entry) => ({
    event: entry.action,
    timestamp: entry.timestamp,
    performedBy: entry.user,
    details: entry.details,
  }));

  return ResponseBuilder.success(
    res,
    {
      invoiceNumber: invoice.invoiceNumber,
      status: invoice.status,
      events,
    },
    'Invoice timeline retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// REOPEN DRAFT
// ======================================================

/**
 * POST /api/v1/invoices/:id/reopen
 * Reopen a draft (Future implementation)
 */
export const reopenDraft = asyncHandler(async (req, res, next) => {
  throw new AppError('Reopen operation is not yet supported', 501, 'NOT_IMPLEMENTED');
});

// ======================================================
// BATCH OPERATIONS
// ======================================================

/**
 * POST /api/v1/invoices/batch/generate
 * Generate multiple invoices in batch
 */
export const batchGenerateInvoices = asyncHandler(async (req, res, next) => {
  const { invoiceIds } = req.body;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;
  const userRole = req.user.role;

  if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
    throw new AppError('Invoice IDs array is required', 400, 'VALIDATION_ERROR');
  }

  const results = [];
  const errors = [];

  for (const invoiceId of invoiceIds) {
    try {
      const result = await invoiceService.generateInvoice(
        invoiceId,
        dealerId,
        userId,
        userRole
      );
      results.push(result);
    } catch (error) {
      errors.push({
        invoiceId,
        error: error.message,
      });
    }
  }

  return ResponseBuilder.success(
    res,
    {
      successful: results,
      failed: errors,
      summary: {
        total: invoiceIds.length,
        successful: results.length,
        failed: errors.length,
      },
    },
    'Batch generation completed',
    HTTP_STATUS.OK
  );
});

/**
 * POST /api/v1/invoices/batch/cancel
 * Cancel multiple invoices in batch
 */
export const batchCancelInvoices = asyncHandler(async (req, res, next) => {
  const { invoiceIds, reason } = req.body;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  if (req.user.role !== 'dealer_admin') {
    throw new AppError('Only Dealer Admin can cancel invoices', 403, 'PERMISSION_DENIED');
  }

  if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
    throw new AppError('Invoice IDs array is required', 400, 'VALIDATION_ERROR');
  }

  if (!reason || reason.trim().length < 10) {
    throw new AppError('Cancellation reason is required (min 10 characters)', 400, 'VALIDATION_ERROR');
  }

  const results = [];
  const errors = [];

  for (const invoiceId of invoiceIds) {
    try {
      const result = await invoiceService.cancelInvoice(
        invoiceId,
        reason,
        dealerId,
        userId
      );
      results.push(result);
    } catch (error) {
      errors.push({
        invoiceId,
        error: error.message,
      });
    }
  }

  return ResponseBuilder.success(
    res,
    {
      successful: results,
      failed: errors,
      summary: {
        total: invoiceIds.length,
        successful: results.length,
        failed: errors.length,
      },
    },
    'Batch cancellation completed',
    HTTP_STATUS.OK
  );
});

// ======================================================
// INVOICE STATISTICS
// ======================================================

/**
 * GET /api/v1/invoices/stats/dashboard
 * Get invoice statistics for dashboard
 */
export const getInvoiceStats = asyncHandler(async (req, res, next) => {
  const { financialYear } = req.query;
  const dealerId = req.user.dealerId;

  const filter = {
    dealer: dealerId,
    isDeleted: false,
  };

  if (financialYear) {
    filter.financialYear = financialYear;
  }

  const [statusCounts, paymentCounts, totalRevenue] = await Promise.all([
    Invoice.aggregate([
      { $match: filter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Invoice.aggregate([
      { $match: filter },
      { $group: { _id: '$paymentStatus', count: { $sum: 1 } } },
    ]),
    Invoice.aggregate([
      { $match: { ...filter, status: 'GENERATED' } },
      { $group: { _id: null, total: { $sum: '$totals.grandTotal' } } },
    ]),
  ]);

  return ResponseBuilder.success(
    res,
    {
      byStatus: statusCounts,
      byPaymentStatus: paymentCounts,
      totalRevenue: totalRevenue[0]?.total || 0,
    },
    'Statistics retrieved successfully',
    HTTP_STATUS.OK
  );
});

export default {
  listInvoices,
  getInvoice,
  createDraft,
  updateDraft,
  deleteDraft,
  duplicateDraft,
  generateInvoice,
  cancelInvoice,
  voidInvoice,
  searchInvoices,
  getInvoiceTimeline,
  reopenDraft,
  batchGenerateInvoices,
  batchCancelInvoices,
  getInvoiceStats,
};
