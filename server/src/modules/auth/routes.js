/**
 * Authentication Routes
 *
 * Defines all authentication-related API endpoints.
 * Follows REST API standards with proper middleware chain.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware } from '../../middleware/authorize.js';
import { securityMiddleware } from '../../middleware/security.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  login,
  refreshToken,
  logout,
  changePassword,
  forgotPassword,
  resetPassword,
  getProfile,
} from './controller.js';

// ======================================================
// ROUTER SETUP
// ======================================================

const router = Router();

// ======================================================
// PUBLIC ROUTES (No authentication required)
// ======================================================

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user and get tokens
 * @access  Public
 */
router.post('/login',
  securityMiddleware.authRateLimiter,
  securityMiddleware.trackFailedLogin,
  validateIdempotencyKey,
  asyncHandler(login)
);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token using refresh token
 * @access  Public
 */
router.post('/refresh',
  securityMiddleware.refreshRateLimiter,
  validateIdempotencyKey,
  asyncHandler(refreshToken)
);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Request password reset
 * @access  Public
 */
router.post('/forgot-password',
  securityMiddleware.authRateLimiter,
  validateIdempotencyKey,
  asyncHandler(forgotPassword)
);

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
router.post('/reset-password',
  securityMiddleware.authRateLimiter,
  validateIdempotencyKey,
  asyncHandler(resetPassword)
);

// ======================================================
// PROTECTED ROUTES (Authentication required)
// ======================================================

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout',
  authMiddleware.authenticate,
  validateIdempotencyKey,
  asyncHandler(logout)
);

/**
 * @route   POST /api/v1/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post('/change-password',
  authMiddleware.authenticate,
  validateIdempotencyKey,
  asyncHandler(changePassword)
);

/**
 * @route   GET /api/v1/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile',
  authMiddleware.authenticate,
  asyncHandler(getProfile)
);

// ======================================================
// EXPORT
// ======================================================

export default router;
