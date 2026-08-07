/**
 * Authorization Middleware
 *
 * Implements multi-layer RBAC:
 * Layer 1: Authentication (JWT validation)
 * Layer 2: Role Authorization
 * Layer 3: Dealer Isolation
 * Layer 4: Business Rules
 */

import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import User from '../models/User.js';
import Dealer from '../models/Dealer.js';
import { SESSION_STATUS } from '../models/Session.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import logger from '../logger/index.js';
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  ROLE_PERMISSIONS,
} from '../constants/permissions.js';
import * as securityMiddleware from './security.js';

// ======================================================
// AUTHENTICATION MIDDLEWARE
// ======================================================

/**
 * Verify JWT token and attach user to request.
 * Layer 1: Authentication
 */
export const authenticate = asyncHandler(async (req, res, next) => {
  // 1. Extract token from header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('No token provided', 401, 'NO_TOKEN');
  }

  const token = authHeader.split(' ')[1];

  try {
    // 2. Verify JWT signature
    const decoded = jwt.verify(token, config.jwt.secret, {
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
    });

    // 3. Check session
    const Session = (await import('../models/Session.js')).default;
    const session = await Session.findOne({
      sessionId: decoded.sessionId,
      status: SESSION_STATUS.ACTIVE,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      throw new AppError('Session expired or invalid', 401, 'SESSION_INVALID');
    }

    // 4. Verify JTI matches
    if (session.accessTokenJti !== decoded.jti) {
      throw new AppError('Invalid token', 401, 'INVALID_TOKEN');
    }

    // 5. Fetch user
    const user = await User.findById(decoded.userId);
    if (!user || user.isDeleted || user.status !== 'ACTIVE') {
      throw new AppError('User not found or inactive', 401, 'USER_INACTIVE');
    }

    // 6. Check if account is locked
    if (user.isAccountLocked()) {
      throw new AppError('Account is locked', 423, 'ACCOUNT_LOCKED');
    }

    // 7. Verify dealer (if not super admin)
    if (user.dealer && !user.isSuperAdmin()) {
      const dealer = await Dealer.findById(user.dealer);
      if (!dealer || dealer.isDeleted || dealer.status !== 'ACTIVE') {
        throw new AppError('Dealer account is not active', 401, 'DEALER_INACTIVE');
      }
    }

    // 8. Update session activity
    await session.updateActivity();

    // 9. Attach user to request
    req.user = {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      dealerId: user.dealer?.toString() || null,
      permissions: ROLE_PERMISSIONS[user.role] || [],
    };
    req.sessionId = session.sessionId;

    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    logger.error('Authentication failed', { error: error.message });
    throw new AppError('Invalid token', 401, 'INVALID_TOKEN');
  }
});

// ======================================================
// AUTHORIZATION MIDDLEWARE
// ======================================================

/**
 * Authorize based on role.
 * Layer 2: Role Authorization
 */
export const authorize = (...allowedRoles) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn('Unauthorized role access', {
        userId: req.user.id,
        role: req.user.role,
        allowedRoles,
        path: req.path,
      });
      throw new AppError('Insufficient permissions', 403, 'PERMISSION_DENIED');
    }

    next();
  });
};

/**
 * Authorize based on permissions.
 * Layer 2: Permission Authorization
 */
export const requirePermission = (...permissions) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
    }

    const hasAccess = hasAllPermissions(req.user.role, permissions);

    if (!hasAccess) {
      logger.warn('Permission denied', {
        userId: req.user.id,
        role: req.user.role,
        requiredPermissions: permissions,
        userPermissions: req.user.permissions,
        path: req.path,
      });
      throw new AppError('Insufficient permissions', 403, 'PERMISSION_DENIED');
    }

    next();
  });
};

/**
 * Authorize if user has any of the specified permissions.
 */
export const requireAnyPermission = (...permissions) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
    }

    const hasAccess = hasAnyPermission(req.user.role, permissions);

    if (!hasAccess) {
      logger.warn('Permission denied', {
        userId: req.user.id,
        role: req.user.role,
        requiredPermissions: permissions,
        userPermissions: req.user.permissions,
        path: req.path,
      });
      throw new AppError('Insufficient permissions', 403, 'PERMISSION_DENIED');
    }

    next();
  });
};

// ======================================================
// DEALER ISOLATION MIDDLEWARE
// ======================================================

/**
 * Ensure user can only access their own dealer's resources.
 * Layer 3: Dealer Isolation
 */
export const dealerIsolation = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
  }

  // Super admin can access all dealers
  if (req.user.role === 'super_admin') {
    return next();
  }

  // For other roles, dealerId is mandatory
  if (!req.user.dealerId) {
    throw new AppError('Dealer context required', 403, 'DEALER_REQUIRED');
  }

  // Extract dealerId from request (params, body, or query)
  const requestedDealerId = req.params.dealerId || req.body.dealerId || req.query.dealerId;

  if (requestedDealerId && requestedDealerId !== req.user.dealerId) {
    logger.warn('Dealer isolation violation', {
      userId: req.user.id,
      userDealerId: req.user.dealerId,
      requestedDealerId,
      path: req.path,
    });
    throw new AppError('Access denied to this dealer', 403, 'DEALER_ISOLATION_VIOLATION');
  }

  next();
});

// ======================================================
// OWNERSHIP VALIDATION MIDDLEWARE
// ======================================================

/**
 * Validate resource ownership.
 * Ensures resource belongs to authenticated user's dealer.
 * Layer 4: Resource Ownership
 */
export const validateOwnership = (resourceType) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
    }

    // Super admin can access any resource
    if (req.user.role === 'super_admin') {
      return next();
    }

    // For other roles, dealerId is mandatory
    if (!req.user.dealerId) {
      throw new AppError('Dealer context required', 403, 'DEALER_REQUIRED');
    }

    const resourceId = req.params.id;
    if (!resourceId) {
      throw new AppError('Resource ID required', 400, 'RESOURCE_ID_REQUIRED');
    }

    // Import model dynamically
    let Model;
    switch (resourceType) {
      case 'invoice':
        Model = (await import('../models/Invoice.js')).default;
        break;
      case 'product':
        Model = (await import('../models/Product.js')).default;
        break;
      case 'accessory':
        Model = (await import('../models/Accessory.js')).default;
        break;
      case 'color':
        Model = (await import('../models/Color.js')).default;
        break;
      case 'finance':
        Model = (await import('../models/Finance.js')).default;
        break;
      case 'transportMode':
        Model = (await import('../models/TransportMode.js')).default;
        break;
      case 'user':
        Model = (await import('../models/User.js')).default;
        break;
      case 'dealerSetting':
        Model = (await import('../models/DealerSetting.js')).default;
        break;
      default:
        throw new AppError('Invalid resource type', 400, 'INVALID_RESOURCE_TYPE');
    }

    // Find resource with dealer filter (prevents timing attacks)
    const resource = await Model.findOne({
      _id: resourceId,
      dealer: req.user.dealerId,
      isDeleted: false,
    });

    if (!resource) {
      logger.warn('Resource not found or access denied', {
        userId: req.user.id,
        resourceType,
        resourceId,
        dealerId: req.user.dealerId,
        path: req.path,
      });
      throw new AppError('Resource not found', 404, 'RESOURCE_NOT_FOUND');
    }

    // Attach resource to request for controller use
    req.resource = resource;

    next();
  });
};

// ======================================================
// COMBINED MIDDLEWARE
// ======================================================

/**
 * Complete authorization chain:
 * 1. Authenticate
 * 2. Authorize (role)
 * 3. Dealer Isolation
 */
export const authMiddleware = {
  authenticate,
  authorize,
  requirePermission,
  requireAnyPermission,
  dealerIsolation,
  validateOwnership,
};

export { securityMiddleware };
export default authMiddleware;