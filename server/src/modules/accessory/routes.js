/**
 * Accessory Routes
 *
 * Defines all accessory management API endpoints.
 * Dealer Admin can manage accessories within their dealer.
 * Invoice Users can view and search accessories.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  listAccessories,
  createAccessory,
  getAccessory,
  updateAccessory,
  deleteAccessory,
  activateAccessory,
  deactivateAccessory,
  searchAccessories,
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
// ACCESSORY ROUTES
// ======================================================

/**
 * @route   GET /api/v1/accessories
 * @desc    List accessories with pagination
 * @access  Dealer Admin, Invoice User
 */
router.get('/',
  authMiddleware.requireAnyPermission('accessory:view', 'accessory:view_all'),
  securityMiddleware.sanitizeQuery(['page', 'limit', 'search', 'status', 'category', 'sortBy', 'sortOrder']),
  asyncHandler(listAccessories)
);

/**
 * @route   POST /api/v1/accessories
 * @desc    Create new accessory
 * @access  Dealer Admin only
 */
router.post('/',
  authMiddleware.requirePermission('accessory:create'),
  validateIdempotencyKey,
  asyncHandler(createAccessory)
);

/**
 * @route   GET /api/v1/accessories/:id
 * @desc    Get accessory by ID
 * @access  Dealer Admin, Invoice User
 */
router.get('/:id',
  authMiddleware.requireAnyPermission('accessory:view', 'accessory:view_all'),
  asyncHandler(getAccessory)
);

/**
 * @route   PUT /api/v1/accessories/:id
 * @desc    Update accessory
 * @access  Dealer Admin only
 */
router.put('/:id',
  authMiddleware.requirePermission('accessory:update'),
  validateIdempotencyKey,
  asyncHandler(updateAccessory)
);

/**
 * @route   DELETE /api/v1/accessories/:id
 * @desc    Delete accessory (soft delete)
 * @access  Dealer Admin only
 */
router.delete('/:id',
  authMiddleware.requirePermission('accessory:delete'),
  validateIdempotencyKey,
  asyncHandler(deleteAccessory)
);

/**
 * @route   POST /api/v1/accessories/:id/activate
 * @desc    Activate accessory
 * @access  Dealer Admin only
 */
router.post('/:id/activate',
  authMiddleware.requirePermission('accessory:activate'),
  validateIdempotencyKey,
  asyncHandler(activateAccessory)
);

/**
 * @route   POST /api/v1/accessories/:id/deactivate
 * @desc    Deactivate accessory
 * @access  Dealer Admin only
 */
router.post('/:id/deactivate',
  authMiddleware.requirePermission('accessory:deactivate'),
  validateIdempotencyKey,
  asyncHandler(deactivateAccessory)
);

/**
 * @route   GET /api/v1/accessories/search
 * @desc    Search accessories (for dropdowns)
 * @access  Dealer Admin, Invoice User
 */
router.get('/search',
  authMiddleware.requireAnyPermission('accessory:view', 'accessory:view_all'),
  asyncHandler(searchAccessories)
);

// ======================================================
// EXPORT
// ======================================================

export default router;