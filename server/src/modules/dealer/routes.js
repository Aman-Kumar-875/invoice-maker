/**
 * Dealer Routes
 *
 * Defines all dealer management API endpoints.
 * Super Admin only for most operations.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware } from '../../middleware/authorize.js';
import { securityMiddleware } from '../../middleware/security.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  listDealers,
  createDealer,
  getDealer,
  updateDealer,
  deleteDealer,
  suspendDealer,
  activateDealer,
  getDealerStats,
  getNextInvoiceNumber,
} from './controller.js';

// ======================================================
// ROUTER SETUP
// ======================================================

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication and super admin authorization to all routes
router.use(authMiddleware.authenticate);

// Next invoice number - accessible by all authenticated users
router.get('/next-invoice-number',
  authMiddleware.requireAnyPermission('invoice:create', 'invoice:view'),
  asyncHandler(getNextInvoiceNumber)
);

router.use(authMiddleware.authorize('super_admin'));

// ======================================================
// DEALER ROUTES
// ======================================================

/**
 * @route   GET /api/v1/dealers
 * @desc    List all dealers with pagination
 * @access  Super Admin
 */
router.get('/',
  securityMiddleware.sanitizeQuery(['page', 'limit', 'search', 'status', 'subscriptionStatus', 'sortBy', 'sortOrder']),
  asyncHandler(listDealers)
);

/**
 * @route   POST /api/v1/dealers
 * @desc    Create new dealer
 * @access  Super Admin
 */
router.post('/',
  validateIdempotencyKey,
  asyncHandler(createDealer)
);

/**
 * @route   GET /api/v1/dealers/:id
 * @desc    Get dealer by ID
 * @access  Super Admin
 */
router.get('/:id',
  asyncHandler(getDealer)
);

/**
 * @route   PUT /api/v1/dealers/:id
 * @desc    Update dealer
 * @access  Super Admin
 */
router.put('/:id',
  validateIdempotencyKey,
  asyncHandler(updateDealer)
);

/**
 * @route   DELETE /api/v1/dealers/:id
 * @desc    Delete dealer (soft delete)
 * @access  Super Admin
 */
router.delete('/:id',
  validateIdempotencyKey,
  asyncHandler(deleteDealer)
);

/**
 * @route   POST /api/v1/dealers/:id/suspend
 * @desc    Suspend dealer
 * @access  Super Admin
 */
router.post('/:id/suspend',
  validateIdempotencyKey,
  asyncHandler(suspendDealer)
);

/**
 * @route   POST /api/v1/dealers/:id/activate
 * @desc    Activate dealer
 * @access  Super Admin
 */
router.post('/:id/activate',
  validateIdempotencyKey,
  asyncHandler(activateDealer)
);

/**
 * @route   GET /api/v1/dealers/:id/stats
 * @desc    Get dealer statistics
 * @access  Super Admin
 */
router.get('/:id/stats',
  asyncHandler(getDealerStats)
);

// ======================================================
// EXPORT
// ======================================================

export default router;