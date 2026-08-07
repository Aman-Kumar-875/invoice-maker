/**
 * User Routes
 *
 * Defines all user management API endpoints.
 * Dealer Admin can manage users within their dealer.
 * Super Admin can manage all users.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  listUsers,
  createUser,
  getUser,
  updateUser,
  deleteUser,
  activateUser,
  deactivateUser,
  resetUserPassword,
  changeUserRole,
  getUserSessions,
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
// USER ROUTES
// ======================================================

/**
 * @route   GET /api/v1/users
 * @desc    List users with pagination
 * @access  Dealer Admin, Super Admin
 */
router.get('/',
  authMiddleware.requireAnyPermission(
    'user:view',
    'user:view_all'
  ),
  securityMiddleware.sanitizeQuery(['page', 'limit', 'search', 'status', 'role', 'sortBy', 'sortOrder', 'allDealers']),
  asyncHandler(listUsers)
);

/**
 * @route   POST /api/v1/users
 * @desc    Create new user
 * @access  Dealer Admin, Super Admin
 */
router.post('/',
  authMiddleware.requirePermission('user:create'),
  validateIdempotencyKey,
  asyncHandler(createUser)
);

/**
 * @route   GET /api/v1/users/:id
 * @desc    Get user by ID
 * @access  Dealer Admin, Super Admin
 */
router.get('/:id',
  authMiddleware.requireAnyPermission('user:view', 'user:view_all'),
  asyncHandler(getUser)
);

/**
 * @route   PUT /api/v1/users/:id
 * @desc    Update user
 * @access  Dealer Admin, Super Admin
 */
router.put('/:id',
  authMiddleware.requirePermission('user:update'),
  validateIdempotencyKey,
  asyncHandler(updateUser)
);

/**
 * @route   DELETE /api/v1/users/:id
 * @desc    Delete user (soft delete)
 * @access  Dealer Admin, Super Admin
 */
router.delete('/:id',
  authMiddleware.requirePermission('user:delete'),
  validateIdempotencyKey,
  asyncHandler(deleteUser)
);

/**
 * @route   POST /api/v1/users/:id/activate
 * @desc    Activate user
 * @access  Dealer Admin, Super Admin
 */
router.post('/:id/activate',
  authMiddleware.requirePermission('user:activate'),
  validateIdempotencyKey,
  asyncHandler(activateUser)
);

/**
 * @route   POST /api/v1/users/:id/deactivate
 * @desc    Deactivate user
 * @access  Dealer Admin, Super Admin
 */
router.post('/:id/deactivate',
  authMiddleware.requirePermission('user:deactivate'),
  validateIdempotencyKey,
  asyncHandler(deactivateUser)
);

/**
 * @route   POST /api/v1/users/:id/reset-password
 * @desc    Reset user password
 * @access  Dealer Admin, Super Admin
 */
router.post('/:id/reset-password',
  authMiddleware.requirePermission('user:reset_password'),
  validateIdempotencyKey,
  asyncHandler(resetUserPassword)
);

/**
 * @route   POST /api/v1/users/:id/change-role
 * @desc    Change user role
 * @access  Dealer Admin, Super Admin
 */
router.post('/:id/change-role',
  authMiddleware.requirePermission('user:change_role'),
  validateIdempotencyKey,
  asyncHandler(changeUserRole)
);

/**
 * @route   GET /api/v1/users/:id/sessions
 * @desc    Get user sessions
 * @access  Dealer Admin, Super Admin
 */
router.get('/:id/sessions',
  authMiddleware.requireAnyPermission('user:view', 'user:view_all'),
  asyncHandler(getUserSessions)
);

// ======================================================
// EXPORT
// ======================================================

export default router;