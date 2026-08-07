/**
 * Invoice Routes
 *
 * Defines all invoice management API endpoints.
 * Dealer Admin and Invoice Users can manage invoices within their dealer.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  listInvoices,
  createInvoice,
  getInvoice,
  updateInvoice,
  generateInvoice,
  cancelInvoice,
  voidInvoice,
  searchInvoices,
} from './controller.js';

// ======================================================
// ROUTER SETUP
// ======================================================

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authMiddleware.authenticate);

// ======================================================
// INVOICE ROUTES
// ======================================================

/**
 * @route   GET /api/v1/invoices
 * @desc    List invoices with pagination
 * @access  Dealer Admin, Invoice User
 */
router.get('/',
  authMiddleware.requireAnyPermission('invoice:view', 'invoice:view_all'),
  securityMiddleware.sanitizeQuery(['page', 'limit', 'search', 'status', 'paymentStatus', 'financialYear', 'sortBy', 'sortOrder']),
  asyncHandler(listInvoices)
);

/**
 * @route   POST /api/v1/invoices
 * @desc    Create new invoice
 * @access  Dealer Admin, Invoice User
 */
router.post('/',
  authMiddleware.requirePermission('invoice:create'),
  validateIdempotencyKey,
  asyncHandler(createInvoice)
);

/**
 * @route   GET /api/v1/invoices/:id
 * @desc    Get invoice by ID
 * @access  Dealer Admin, Invoice User
 */
router.get('/:id',
  authMiddleware.requireAnyPermission('invoice:view', 'invoice:view_all'),
  asyncHandler(getInvoice)
);

/**
 * @route   PUT /api/v1/invoices/:id
 * @desc    Update invoice
 * @access  Dealer Admin, Invoice User (draft only)
 */
router.put('/:id',
  authMiddleware.requireAnyPermission('invoice:update', 'invoice:update_draft'),
  validateIdempotencyKey,
  asyncHandler(updateInvoice)
);

/**
 * @route   POST /api/v1/invoices/:id/generate
 * @desc    Generate invoice (change status to GENERATED)
 * @access  Dealer Admin, Invoice User
 */
router.post('/:id/generate',
  authMiddleware.requirePermission('invoice:generate'),
  validateIdempotencyKey,
  asyncHandler(generateInvoice)
);

/**
 * @route   POST /api/v1/invoices/:id/cancel
 * @desc    Cancel invoice
 * @access  Dealer Admin only
 */
router.post('/:id/cancel',
  authMiddleware.requirePermission('invoice:cancel'),
  validateIdempotencyKey,
  asyncHandler(cancelInvoice)
);

/**
 * @route   POST /api/v1/invoices/:id/void
 * @desc    Void invoice
 * @access  Dealer Admin only
 */
router.post('/:id/void',
  authMiddleware.requirePermission('invoice:void'),
  validateIdempotencyKey,
  asyncHandler(voidInvoice)
);

/**
 * @route   GET /api/v1/invoices/search
 * @desc    Search invoices (for dropdowns)
 * @access  Dealer Admin, Invoice User
 */
router.get('/search',
  authMiddleware.requireAnyPermission('invoice:view', 'invoice:view_all'),
  asyncHandler(searchInvoices)
);

// ======================================================
// EXPORT
// ======================================================

export default router;