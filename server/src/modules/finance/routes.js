/**
 * Finance Routes
 *
 * Defines all finance company management API endpoints.
 * Dealer Admin can manage finance companies within their dealer.
 * Invoice Users can view and search finance companies.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  listFinance,
  createFinance,
  getFinance,
  updateFinance,
  deleteFinance,
  activateFinance,
  deactivateFinance,
  searchFinance,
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
// FINANCE ROUTES
// ======================================================

/**
 * @route   GET /api/v1/finance
 * @desc    List finance companies with pagination
 * @access  Dealer Admin, Invoice User
 */
router.get('/',
  authMiddleware.requireAnyPermission('finance:view', 'finance:view_all'),
  securityMiddleware.sanitizeQuery(['page', 'limit', 'search', 'status', 'sortBy', 'sortOrder']),
  asyncHandler(listFinance)
);

/**
 * @route   POST /api/v1/finance
 * @desc    Create new finance company
 * @access  Dealer Admin only
 */
router.post('/',
  authMiddleware.requirePermission('finance:create'),
  validateIdempotencyKey,
  asyncHandler(createFinance)
);

/**
 * @route   GET /api/v1/finance/:id
 * @desc    Get finance company by ID
 * @access  Dealer Admin, Invoice User
 */
router.get('/:id',
  authMiddleware.requireAnyPermission('finance:view', 'finance:view_all'),
  asyncHandler(getFinance)
);

/**
 * @route   PUT /api/v1/finance/:id
 * @desc    Update finance company
 * @access  Dealer Admin only
 */
router.put('/:id',
  authMiddleware.requirePermission('finance:update'),
  validateIdempotencyKey,
  asyncHandler(updateFinance)
);

/**
 * @route   DELETE /api/v1/finance/:id
 * @desc    Delete finance company (soft delete)
 * @access  Dealer Admin only
 */
router.delete('/:id',
  authMiddleware.requirePermission('finance:delete'),
  validateIdempotencyKey,
  asyncHandler(deleteFinance)
);

/**
 * @route   POST /api/v1/finance/:id/activate
 * @desc    Activate finance company
 * @access  Dealer Admin only
 */
router.post('/:id/activate',
  authMiddleware.requirePermission('finance:activate'),
  validateIdempotencyKey,
  asyncHandler(activateFinance)
);

/**
 * @route   POST /api/v1/finance/:id/deactivate
 * @desc    Deactivate finance company
 * @access  Dealer Admin only
 */
router.post('/:id/deactivate',
  authMiddleware.requirePermission('finance:deactivate'),
  validateIdempotencyKey,
  asyncHandler(deactivateFinance)
);

/**
 * @route   GET /api/v1/finance/search
 * @desc    Search finance companies (for dropdowns)
 * @access  Dealer Admin, Invoice User
 */
router.get('/search',
  authMiddleware.requireAnyPermission('finance:view', 'finance:view_all'),
  asyncHandler(searchFinance)
);

// ======================================================
// EXPORT
// ======================================================

export default router;