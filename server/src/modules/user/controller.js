/**
 * User Controller
 *
 * Handles user management operations.
 * Dealer Admin can manage users within their dealer.
 * Super Admin can manage all users.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import AppError from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import User from '../../models/User.js';
import { ROLE_PERMISSIONS } from '../../constants/permissions.js';

// ======================================================
// LIST USERS
// ======================================================

export const listUsers = asyncHandler(async (req, res, next) => {
  const { page, limit } = req.pagination;
  const { search, status, role } = req.filters;
  const { sortBy, sortOrder } = req.sort;

  // Build filter - users belong to authenticated user's dealer
  const filter = {
    isDeleted: false,
    dealer: req.user.dealerId,
  };

  // Super admin can see all users (no dealer filter)
  if (req.user.role === 'super_admin' && req.query.allDealers) {
    delete filter.dealer;
  }

  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) filter.status = status;
  if (role) filter.role = role;

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [users, total] = await Promise.all([
    User.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-password -passwordResetToken -passwordResetExpires')
      .lean(),
    User.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    users,
    page,
    limit,
    total,
    'Users retrieved successfully'
  );
});

// ======================================================
// CREATE USER
// ======================================================

export const createUser = asyncHandler(async (req, res, next) => {
  const userData = req.body;

  // Set dealer from authenticated user
  userData.dealer = req.user.dealerId;

  // Check if email already exists
  const existingEmail = await User.findOne({
    email: userData.email.toLowerCase(),
    isDeleted: false,
  });

  if (existingEmail) {
    throw new AppError('Email already exists', 409, 'RES_002');
  }

  // Check if mobile already exists
  if (userData.mobile) {
    const existingMobile = await User.findOne({
      mobile: userData.mobile,
      isDeleted: false,
    });

    if (existingMobile) {
      throw new AppError('Mobile number already exists', 409, 'RES_002');
    }
  }

  // Validate role permissions
  if (userData.role && !ROLE_PERMISSIONS[userData.role]) {
    throw new AppError('Invalid role', 400, 'VAL_001');
  }

  // Create user
  const user = await User.create(userData);

  // Remove password from response
  user.password = undefined;

  logger.info('User created successfully', {
    userId: user._id,
    email: user.email,
    role: user.role,
    dealerId: user.dealer,
    createdBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    user,
    'User created successfully',
    HTTP_STATUS.CREATED
  );
});

// ======================================================
// GET USER
// ======================================================

export const getUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only view users in their dealer
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const user = await User.findOne(filter).select('-password -passwordResetToken -passwordResetExpires');

  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    user,
    'User retrieved successfully'
  );
});

// ======================================================
// UPDATE USER
// ======================================================

export const updateUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only update users in their dealer
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  // Find user
  const user = await User.findOne(filter);
  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  // Check if email is being changed
  if (updateData.email && updateData.email !== user.email) {
    const existingEmail = await User.findOne({
      email: updateData.email.toLowerCase(),
      isDeleted: false,
      _id: { $ne: id },
    });

    if (existingEmail) {
      throw new AppError('Email already exists', 409, 'RES_002');
    }
  }

  // Check if mobile is being changed
  if (updateData.mobile && updateData.mobile !== user.mobile) {
    const existingMobile = await User.findOne({
      mobile: updateData.mobile,
      isDeleted: false,
      _id: { $ne: id },
    });

    if (existingMobile) {
      throw new AppError('Mobile number already exists', 409, 'RES_002');
    }
  }

  // Validate role permissions
  if (updateData.role && !ROLE_PERMISSIONS[updateData.role]) {
    throw new AppError('Invalid role', 400, 'VAL_001');
  }

  // Prevent non-super-admin from creating super admin
  if (updateData.role === 'super_admin' && req.user.role !== 'super_admin') {
    throw new AppError('Insufficient permissions', 403, 'AUTH_006');
  }

  // Update user
  Object.assign(user, updateData);
  await user.save();

  // Remove password from response
  user.password = undefined;

  logger.info('User updated successfully', {
    userId: user._id,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    user,
    'User updated successfully'
  );
});

// ======================================================
// DELETE USER (Soft Delete)
// ======================================================

export const deleteUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only delete users in their dealer
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const user = await User.findOne(filter);
  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  // Prevent self-deletion
  if (user._id.toString() === req.user.id) {
    throw new AppError('Cannot delete your own account', 400, 'BIZ_001');
  }

  // Soft delete
  user.isDeleted = true;
  user.deletedAt = new Date();
  user.deletedBy = req.user.id;
  await user.save();

  // Revoke all sessions
  const Session = (await import('../../models/Session.js')).default;
  await Session.revokeAllByUser(user._id, 'User deleted');

  logger.info('User deleted successfully', {
    userId: user._id,
    deletedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    null,
    'User deleted successfully'
  );
});

// ======================================================
// ACTIVATE USER
// ======================================================

export const activateUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only activate users in their dealer
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const user = await User.findOne(filter);
  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  user.status = 'ACTIVE';
  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  await user.save();

  logger.info('User activated successfully', {
    userId: user._id,
    activatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    user,
    'User activated successfully'
  );
});

// ======================================================
// DEACTIVATE USER
// ======================================================

export const deactivateUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only deactivate users in their dealer
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const user = await User.findOne(filter);
  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  // Prevent self-deactivation
  if (user._id.toString() === req.user.id) {
    throw new AppError('Cannot deactivate your own account', 400, 'BIZ_001');
  }

  user.status = 'INACTIVE';
  await user.save();

  // Revoke all sessions
  const Session = (await import('../../models/Session.js')).default;
  await Session.revokeAllByUser(user._id, 'User deactivated');

  logger.info('User deactivated successfully', {
    userId: user._id,
    deactivatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    user,
    'User deactivated successfully'
  );
});

// ======================================================
// RESET USER PASSWORD
// ======================================================

export const resetUserPassword = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { newPassword } = req.body;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only reset passwords in their dealer
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const user = await User.findOne(filter);
  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  // Update password
  user.password = newPassword;
  user.passwordChangedAt = new Date();
  await user.save();

  // Revoke all sessions
  const Session = (await import('../../models/Session.js')).default;
  await Session.revokeAllByUser(user._id, 'Password reset by admin');

  logger.info('User password reset successfully', {
    userId: user._id,
    resetBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Password reset successfully. User must login with new password.'
  );
});

// ======================================================
// CHANGE USER ROLE
// ======================================================

export const changeUserRole = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { role } = req.body;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only change roles in their dealer
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const user = await User.findOne(filter);
  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  // Validate role
  if (!ROLE_PERMISSIONS[role]) {
    throw new AppError('Invalid role', 400, 'VAL_001');
  }

  // Prevent non-super-admin from creating super admin
  if (role === 'super_admin' && req.user.role !== 'super_admin') {
    throw new AppError('Insufficient permissions', 403, 'AUTH_006');
  }

  // Prevent self-role change
  if (user._id.toString() === req.user.id) {
    throw new AppError('Cannot change your own role', 400, 'BIZ_001');
  }

  const oldRole = user.role;
  user.role = role;
  await user.save();

  logger.info('User role changed successfully', {
    userId: user._id,
    oldRole,
    newRole: role,
    changedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    user,
    'User role changed successfully'
  );
});

// ======================================================
// GET USER SESSIONS
// ======================================================

export const getUserSessions = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Build filter
  const filter = {
    _id: id,
    isDeleted: false,
  };

  // Non-super-admin can only view users in their dealer
  if (req.user.role !== 'super_admin') {
    filter.dealer = req.user.dealerId;
  }

  const user = await User.findOne(filter);
  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  // Get active sessions
  const Session = (await import('../../models/Session.js')).default;
  const sessions = await Session.findActiveByUser(user._id);

  return ResponseBuilder.success(
    res,
    sessions,
    'User sessions retrieved successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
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
};