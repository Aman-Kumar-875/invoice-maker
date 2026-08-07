/**
 * Invoice Routes
 *
 * Defines all invoice management API endpoints.
 * Organized into logical sections:
 * - Core invoice operations (CRUD)
 * - Lifecycle operations (generation, cancellation)
 * - Batch operations
 * - Statistics
 *
 * @module routes/invoice
 */

import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import { validate, createDraftInvoiceSchema, updateDraftInvoiceSchema, listInvoicesQuerySchema, generateInvoiceSchema, cancelInvoiceSchema, duplicateInvoiceSchema } from './invoice.validation.js';
import * as invoiceController from './invoice.controller.js';
import * as pdfController from './pdf.controller.js';
import * as paymentController from './payment.controller.js';

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authenticate);

// ======================================================
// CORE INVOICE OPERATIONS
// ======================================================

/**
 * @route   GET /api/v1/invoices
 * @desc    List invoices with advanced filtering and pagination
 * @query   page, limit, search, status, paymentStatus, financialYear, fromDate, toDate, sortBy, sortOrder
 * @access  Dealer Admin, Invoice User
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/',
  authorize('invoice:view', 'invoice:view_all'),
  validate(listInvoicesQuerySchema, 'query'),
  invoiceController.listInvoices
);

/**
 * @route   POST /api/v1/invoices
 * @desc    Create new draft invoice
 * @body    Customer, Product, Accessories, Finance, Payment
 * @access  Dealer Admin, Invoice User
 * @permission invoice:create
 */
router.post(
  '/',
  authorize('invoice:create'),
  validateIdempotencyKey,
  validate(createDraftInvoiceSchema, 'body'),
  invoiceController.createDraft
);

/**
 * @route   GET /api/v1/invoices/search
 * @desc    Advanced search across multiple fields
 * @query   q (search query), status, paymentStatus
 * @access  Dealer Admin, Invoice User
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/search',
  authorize('invoice:view', 'invoice:view_all'),
  invoiceController.searchInvoices
);

/**
 * @route   GET /api/v1/invoices/stats/dashboard
 * @desc    Get invoice statistics for dashboard
 * @query   financialYear (optional)
 * @access  Dealer Admin
 * @permission invoice:view_all
 */
router.get(
  '/stats/dashboard',
  authorize('invoice:view_all'),
  invoiceController.getInvoiceStats
);

/**
 * @route   GET /api/v1/invoices/:id
 * @desc    Get single invoice with all details
 * @access  Dealer Admin, Invoice User
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/:id',
  authorize('invoice:view', 'invoice:view_all'),
  invoiceController.getInvoice
);

/**
 * @route   PUT /api/v1/invoices/:id
 * @desc    Update draft invoice
 * @body    Customer, Product, Accessories, Finance, Payment (all optional)
 * @access  Dealer Admin, Invoice User (draft only)
 * @permission invoice:update or invoice:update_draft
 */
router.put(
  '/:id',
  authorize('invoice:update', 'invoice:update_draft'),
  validateIdempotencyKey,
  validate(updateDraftInvoiceSchema, 'body'),
  invoiceController.updateDraft
);

/**
 * @route   DELETE /api/v1/invoices/:id
 * @desc    Soft delete draft invoice
 * @access  Dealer Admin, Invoice User (draft only)
 * @permission invoice:delete
 */
router.delete(
  '/:id',
  authorize('invoice:delete'),
  invoiceController.deleteDraft
);

// ======================================================
// INVOICE LIFECYCLE OPERATIONS
// ======================================================

/**
 * @route   POST /api/v1/invoices/:id/duplicate
 * @desc    Create duplicate invoice as draft
 * @access  Dealer Admin, Invoice User
 * @permission invoice:create
 */
router.post(
  '/:id/duplicate',
  authorize('invoice:create'),
  validate(duplicateInvoiceSchema, 'body'),
  invoiceController.duplicateDraft
);

/**
 * @route   POST /api/v1/invoices/:id/generate
 * @desc    Generate invoice (DRAFT -> GENERATED)
 * @flow    Validate Draft -> Get Counter -> Generate Number -> Create Snapshots -> Calculate GST -> Save
 * @access  Dealer Admin, Invoice User
 * @permission invoice:generate
 */
router.post(
  '/:id/generate',
  authorize('invoice:generate'),
  validateIdempotencyKey,
  validate(generateInvoiceSchema, 'body'),
  invoiceController.generateInvoice
);

/**
 * @route   POST /api/v1/invoices/:id/cancel
 * @desc    Cancel generated invoice
 * @body    reason (required, min 10 chars)
 * @access  Dealer Admin only
 * @permission invoice:cancel
 */
router.post(
  '/:id/cancel',
  authorize('invoice:cancel'),
  validateIdempotencyKey,
  validate(cancelInvoiceSchema, 'body'),
  invoiceController.cancelInvoice
);

/**
 * @route   POST /api/v1/invoices/:id/void
 * @desc    Void invoice (Future)
 * @access  Not yet implemented
 */
router.post(
  '/:id/void',
  authorize('invoice:void'),
  invoiceController.voidInvoice
);

/**
 * @route   POST /api/v1/invoices/:id/reopen
 * @desc    Reopen draft from generated (Future)
 * @access  Not yet implemented
 */
router.post(
  '/:id/reopen',
  authorize('invoice:update'),
  invoiceController.reopenDraft
);

/**
 * @route   GET /api/v1/invoices/:id/timeline
 * @desc    Get complete invoice lifecycle timeline
 * @access  Dealer Admin, Invoice User (own invoices)
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/:id/timeline',
  authorize('invoice:view', 'invoice:view_all'),
  invoiceController.getInvoiceTimeline
);

// ======================================================
// BATCH OPERATIONS
// ======================================================

/**
 * @route   POST /api/v1/invoices/batch/generate
 * @desc    Generate multiple invoices in batch
 * @body    invoiceIds (array)
 * @access  Dealer Admin, Invoice User
 * @permission invoice:generate
 */
router.post(
  '/batch/generate',
  authorize('invoice:generate'),
  validateIdempotencyKey,
  invoiceController.batchGenerateInvoices
);

/**
 * @route   POST /api/v1/invoices/batch/cancel
 * @desc    Cancel multiple invoices in batch
 * @body    invoiceIds (array), reason (string)
 * @access  Dealer Admin only
 * @permission invoice:cancel
 */
router.post(
  '/batch/cancel',
  authorize('invoice:cancel'),
  validateIdempotencyKey,
  invoiceController.batchCancelInvoices
);

// ======================================================
// PDF OPERATIONS
// ======================================================

/**
 * @route   POST /api/v1/invoices/:id/pdf
 * @desc    Generate PDF (returns PDF stream)
 * @access  Dealer Admin, Invoice User (own invoices)
 * @permission invoice:pdf
 */
router.post(
  '/:id/pdf',
  authorize('invoice:pdf'),
  validateIdempotencyKey,
  pdfController.generatePdf
);

/**
 * @route   GET /api/v1/invoices/:id/pdf
 * @desc    Download PDF
 * @access  Dealer Admin, Invoice User (own invoices)
 * @permission invoice:pdf
 */
router.get(
  '/:id/pdf',
  authorize('invoice:pdf'),
  pdfController.downloadPdf
);

/**
 * @route   POST /api/v1/invoices/:id/share/email
 * @desc    Share invoice via email
 * @body    recipientEmail (required)
 * @access  Dealer Admin, Invoice User (own invoices)
 * @permission invoice:share
 */
router.post(
  '/:id/share/email',
  authorize('invoice:share'),
  validateIdempotencyKey,
  pdfController.shareViaEmail
);

/**
 * @route   POST /api/v1/invoices/:id/share/whatsapp
 * @desc    Share invoice via WhatsApp
 * @body    mobileNumber (required)
 * @access  Dealer Admin, Invoice User (own invoices)
 * @permission invoice:share
 */
router.post(
  '/:id/share/whatsapp',
  authorize('invoice:share'),
  validateIdempotencyKey,
  pdfController.shareViaWhatsapp
);

/**
 * @route   GET /api/v1/invoices/:id/print-history
 * @desc    Get PDF generation and print history
 * @access  Dealer Admin, Invoice User (own invoices)
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/:id/print-history',
  authorize('invoice:view', 'invoice:view_all'),
  pdfController.getPrintHistory
);

// ======================================================
// PAYMENT OPERATIONS
// ======================================================

/**
 * @route   PATCH /api/v1/invoices/:id/payment
 * @desc    Update invoice payment
 * @body    paymentMode, amount, status, reference, remarks
 * @access  Dealer Admin, Invoice User (own invoices)
 * @permission invoice:payment
 */
router.patch(
  '/:id/payment',
  authorize('invoice:payment'),
  validateIdempotencyKey,
  paymentController.updatePayment
);

/**
 * @route   GET /api/v1/invoices/:id/payment-history
 * @desc    Get payment history for invoice
 * @access  Dealer Admin, Invoice User (own invoices)
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/:id/payment-history',
  authorize('invoice:view', 'invoice:view_all'),
  paymentController.getPaymentHistory
);

export default router;
