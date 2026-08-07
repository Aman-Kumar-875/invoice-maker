/**
 * Transport Routes
 *
 * Defines all transport mode management API endpoints.
 * Dealer Admin can manage transport modes within their dealer.
 * Invoice Users can view and search transport modes.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  listTransport,
  createTransport,
  getTransport,
  updateTransport,
  deleteTransport,
  activateTransport,
  deactivateTransport,
  searchTransport,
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
// TRANSPORT ROUTES
// ======================================================

/**
 * @route   GET /api/v1/transport
 * @desc    List transport modes with pagination
 * @access  Dealer Admin, Invoice User
 */
router.get('/',
  authMiddleware.requireAnyPermission('transport:view', 'transport:view_all'),
  securityMiddleware.sanitizeQuery(['page', 'limit', 'search', 'status', 'sortBy', 'sortOrder']),
  asyncHandler(listTransport)
);

/**
 * @route   POST /api/v1/transport
 * @desc    Create new transport mode
 * @access  Dealer Admin only
 */
router.post('/',
  authMiddleware.requirePermission('transport:create'),
  validateIdempotencyKey,
  asyncHandler(createTransport)
);

/**
 * @route   GET /api/v1/transport/:id
 * @desc    Get transport mode by ID
 * @access  Dealer Admin, Invoice User
 */
router.get('/:id',
  authMiddleware.requireAnyPermission('transport:view', 'transport:view_all'),
  asyncHandler(getTransport)
);

/**
 * @route   PUT /api/v1/transport/:id
 * @desc    Update transport mode
 * @access  Dealer Admin only
 */
router.put('/:id',
  authMiddleware.requirePermission('transport:update'),
  validateIdempotencyKey,
  asyncHandler(updateTransport)
);

/**
 * @route   DELETE /api/v1/transport/:id
 * @desc    Delete transport mode (soft delete)
 * @access  Dealer Admin only
 */
router.delete('/:id',
  authMiddleware.requirePermission('transport:delete'),
  validateIdempotencyKey,
  asyncHandler(deleteTransport)
);

/**
 * @route   POST /api/v1/transport/:id/activate
 * @desc    Activate transport mode
 * @access  Dealer Admin only
 */
router.post('/:id/activate',
  authMiddleware.requirePermission('transport:activate'),
  validateIdempotencyKey,
  asyncHandler(activateTransport)
);

/**
 * @route   POST /api/v1/transport/:id/deactivate
 * @desc    Deactivate transport mode
 * @access  Dealer Admin only
 */
router.post('/:id/deactivate',
  authMiddleware.requirePermission('transport:deactivate'),
  validateIdempotencyKey,
  asyncHandler(deactivateTransport)
);

/**
 * @route   GET /api/v1/transport/search
 * @desc    Search transport modes (for dropdowns)
 * @access  Dealer Admin, Invoice User
 */
router.get('/search',
  authMiddleware.requireAnyPermission('transport:view', 'transport:view_all'),
  asyncHandler(searchTransport)
);

// ======================================================
// EXPORT
// ======================================================

export default router;