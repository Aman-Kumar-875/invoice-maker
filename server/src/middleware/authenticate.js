import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import User from '../models/User.js';
import { AuthenticationError, AuthorizationError } from '../utils/AppError.js';
import logger from '../logger/index.js';

/**
 * Authenticate request using JWT Bearer token.
 * Attaches user and dealerId to req.
 */
export const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('No token provided');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret, {
      issuer: config.jwt.issuer,
    });

    const user = await User.findById(decoded.sub).populate('dealer');
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Account is deactivated. Contact your administrator.');
    }

    if (user.dealer && !user.dealer.isActive) {
      throw new AuthenticationError('Dealer account is deactivated. Contact support.');
    }

    req.user = user;
    req.dealerId = user.dealer?._id?.toString() || null;
    next();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return next(error);
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new AuthenticationError('Invalid token'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AuthenticationError('Token has expired'));
    }
    if (error.name === 'NotBeforeError') {
      return next(new AuthenticationError('Token is not yet active'));
    }
    next(error);
  }
};

/**
 * Authorize request based on user roles and permissions.
 * @param  {...string} requiredRolesOrPermissions - Allowed roles or permissions
 */
export const authorize = (...requiredRolesOrPermissions) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AuthenticationError('Authentication required'));
    }

    // Check if user has the required role or permission
    const hasAuthorization = requiredRolesOrPermissions.some((roleOrPermission) => {
      // Check if it's a role (super_admin, dealer_admin, invoice_user)
      const standardRoles = ['super_admin', 'dealer_admin', 'invoice_user'];
      if (standardRoles.includes(roleOrPermission)) {
        return req.user.role === roleOrPermission;
      }
      
      // Otherwise, check if user has the permission
      return req.user.permissions && req.user.permissions.includes(roleOrPermission);
    });

    if (!hasAuthorization) {
      logger.warn(`Authorization failed for user ${req.user._id}: required ${requiredRolesOrPermissions.join(', ')}, had role=${req.user.role}, permissions=${(req.user.permissions || []).join(',')}`);
      return next(new AuthorizationError('Insufficient permissions'));
    }
    next();
  };
};

/**
 * Scope request to user's dealer.
 * Super admin can override scope via query param.
 */
export const dealerScope = (req, _res, next) => {
  if (req.user.role === 'super_admin') {
    // Super admin can access any dealer's data
    // If a dealerId is specified in query, use that
    if (req.query.dealerId) {
      req.dealerId = req.query.dealerId;
    }
    return next();
  }

  // Other roles are scoped to their own dealer
  if (!req.dealerId) {
    return next(new AuthorizationError('No dealer scope assigned'));
  }

  // Prevent access to other dealer's data via params/body
  const requestDealerId = req.params.dealerId || req.body.dealerId || req.query.targetDealerId;
  if (requestDealerId && requestDealerId !== req.dealerId) {
    return next(new AuthorizationError('Cannot access other dealer data'));
  }

  next();
};