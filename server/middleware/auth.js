import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import User from '../models/User.js';
import { UnauthorizedError, ForbiddenError } from './errorHandler.js';

export const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret);

    const user = await User.findById(decoded.id).populate('dealer');
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Account is deactivated');
    }

    if (user.dealer && !user.dealer.isActive) {
      throw new UnauthorizedError('Dealer account is deactivated');
    }

    req.user = user;
    req.dealerId = user.dealer?._id || null;
    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return next(error);
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new UnauthorizedError('Invalid token'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Token expired'));
    }
    next(error);
  }
};

export const authorize = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
  };
};

export const dealerScope = (req, _res, next) => {
  // Super admin can access any dealer's data
  if (req.user.role === 'super_admin') {
    return next();
  }

  // Other roles are scoped to their dealer
  if (!req.dealerId) {
    return next(new ForbiddenError('No dealer scope'));
  }

  // If request has a dealer param, ensure it matches
  const requestDealerId = req.params.dealerId || req.body.dealerId || req.query.dealerId;
  if (requestDealerId && requestDealerId !== req.dealerId.toString()) {
    return next(new ForbiddenError('Cannot access other dealer data'));
  }

  next();
};