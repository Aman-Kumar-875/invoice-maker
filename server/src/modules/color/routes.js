/**
 * Color Routes
 *
 * Defines all color management API endpoints.
 * Dealer Admin can manage colors within their dealer.
 * Invoice Users can view and search colors.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  listColors,
  createColor,
  getColor,
  updateColor,
  deleteColor,
  activateColor,
  deactivateColor,
  searchColors,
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
// COLOR ROUTES
// ======================================================

/**
 * @route   GET /api/v1/colors
 * @desc    List colors with pagination
 * @access  Dealer Admin, Invoice User
 */
router.get('/',
  authMiddleware.requireAnyPermission('color:view', 'color:view_all'),
  securityMiddleware.sanitizeQuery(['page', 'limit', 'search', 'status', 'sortBy', 'sortOrder']),
  asyncHandler(listColors)
);

/**
 * @route   POST /api/v1/colors
 * @desc    Create new color
 * @access  Dealer Admin only
 */
router.post('/',
  authMiddleware.requirePermission('color:create'),
  validateIdempotencyKey,
  asyncHandler(createColor)
);

/**
 * @route   GET /api/v1/colors/:id
 * @desc    Get color by ID
 * @access  Dealer Admin, Invoice User
 */
router.get('/:id',
  authMiddleware.requireAnyPermission('color:view', 'color:view_all'),
  asyncHandler(getColor)
);

/**
 * @route   PUT /api/v1/colors/:id
 * @desc    Update color
 * @access  Dealer Admin only
 */
router.put('/:id',
  authMiddleware.requirePermission('color:update'),
  validateIdempotencyKey,
  asyncHandler(updateColor)
);

/**
 * @route   DELETE /api/v1/colors/:id
 * @desc    Delete color (soft delete)
 * @access  Dealer Admin only
 */
router.delete('/:id',
  authMiddleware.requirePermission('color:delete'),
  validateIdempotencyKey,
  asyncHandler(deleteColor)
);

/**
 * @route   POST /api/v1/colors/:id/activate
 * @desc    Activate color
 * @access  Dealer Admin only
 */
router.post('/:id/activate',
  authMiddleware.requirePermission('color:activate'),
  validateIdempotencyKey,
  asyncHandler(activateColor)
);

/**
 * @route   POST /api/v1/colors/:id/deactivate
 * @desc    Deactivate color
 * @access  Dealer Admin only
 */
router.post('/:id/deactivate',
  authMiddleware.requirePermission('color:deactivate'),
  validateIdempotencyKey,
  asyncHandler(deactivateColor)
);

/**
 * @route   GET /api/v1/colors/search
 * @desc    Search colors (for dropdowns)
 * @access  Dealer Admin, Invoice User
 */
router.get('/search',
  authMiddleware.requireAnyPermission('color:view', 'color:view_all'),
  asyncHandler(searchColors)
);

// ======================================================
// EXPORT
// ======================================================

export default router;