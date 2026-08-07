/**
 * Authentication Controller
 *
 * Handles user authentication, token management, and password operations.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { securityMiddleware } from '../../middleware/security.js';
import RefreshTokenService from '../../services/RefreshTokenService.js';
import User from '../../models/User.js';
import AppError from '../../utils/AppError.js';
import logger from '../../logger/index.js';

// ======================================================
// LOGIN
// ======================================================

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate input
  if (!email || !password) {
    throw new AppError('Email and password are required', 400, 'VAL_001');
  }

  // Find user and include the password hash for verification
  const user = await User.findOne({
    email: email.toLowerCase(),
    isDeleted: false,
  }).select('+password');

  if (!user) {
    // Record failed login
    if (req.failedLoginTracker) {
      req.failedLoginTracker.recordFailure();
    }
    throw new AppError('Invalid email or password', 401, 'AUTH_001');
  }

  // Check if user is active
  if (user.status !== 'ACTIVE') {
    throw new AppError('Account is not active', 401, 'AUTH_002');
  }

  // Check if account is locked
  if (user.isAccountLocked()) {
    throw new AppError('Account is locked due to multiple failed attempts', 423, 'AUTH_004');
  }

  // Validate password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    // Record failed login
    if (req.failedLoginTracker) {
      req.failedLoginTracker.recordFailure();
    }
    
    // Increment failed login attempts
    await user.incrementFailedLogin();
    
    throw new AppError('Invalid email or password', 401, 'AUTH_001');
  }

  // Reset failed login attempts
  await user.resetFailedLogin();

  // Issue tokens
  const deviceInfo = {
    deviceType: req.deviceType,
    deviceName: req.deviceName,
    browser: req.browser,
    operatingSystem: req.operatingSystem,
    userAgent: req.userAgent,
  };

  const tokens = await RefreshTokenService.issueTokens(
    user,
    deviceInfo,
    req.ip,
    {
      country: req.country,
      city: req.city,
    }
  );

  // Reset failed login tracker
  if (req.failedLoginTracker) {
    req.failedLoginTracker.reset();
  }

  logger.info('User logged in successfully', {
    userId: user._id,
    email: user.email,
    role: user.role,
    ip: req.ip,
  });

  return ResponseBuilder.success(
    res,
    tokens,
    'Login successful'
  );
});

// ======================================================
// REFRESH TOKEN
// ======================================================

export const refreshToken = asyncHandler(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError('Refresh token is required', 400, 'VAL_001');
  }

  const deviceInfo = {
    deviceType: req.deviceType,
    deviceName: req.deviceName,
    browser: req.browser,
    operatingSystem: req.operatingSystem,
    userAgent: req.userAgent,
  };

  const tokens = await RefreshTokenService.refreshTokens(
    refreshToken,
    deviceInfo,
    req.ip
  );

  logger.info('Token refreshed successfully', {
    userId: tokens.user.id,
    sessionId: tokens.sessionId,
  });

  return ResponseBuilder.success(
    res,
    tokens,
    'Token refreshed successfully'
  );
});

// ======================================================
// LOGOUT
// ======================================================

export const logout = asyncHandler(async (req, res, next) => {
  const sessionId = req.sessionId;

  if (sessionId) {
    await RefreshTokenService.logout(sessionId);
  }

  logger.info('User logged out', {
    userId: req.user?.id,
    sessionId,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Logout successful'
  );
});

// ======================================================
// CHANGE PASSWORD
// ======================================================

export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  // Validate input
  if (!currentPassword || !newPassword) {
    throw new AppError('Current password and new password are required', 400, 'VAL_001');
  }

  // Find user
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  // Verify current password
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    throw new AppError('Current password is incorrect', 401, 'AUTH_001');
  }

  // Check if new password is different
  const isSamePassword = await user.comparePassword(newPassword);
  if (isSamePassword) {
    throw new AppError('New password must be different from current password', 400, 'VAL_001');
  }

  // Update password
  user.password = newPassword;
  user.passwordChangedAt = new Date();
  await user.save();

  // Revoke all sessions except current
  await RefreshTokenService.globalLogout(userId, 'Password changed');

  logger.info('Password changed successfully', {
    userId: user._id,
    email: user.email,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Password changed successfully. Please login again.'
  );
});

// ======================================================
// FORGOT PASSWORD
// ======================================================

export const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    throw new AppError('Email is required', 400, 'VAL_001');
  }

  // Find user
  const user = await User.findOne({
    email: email.toLowerCase(),
    isDeleted: false,
  });

  // Always return success to prevent email enumeration
  if (!user) {
    logger.warn('Password reset requested for non-existent email', { email });
    return ResponseBuilder.success(
      res,
      null,
      'If an account exists with this email, you will receive a password reset link.'
    );
  }

  // Generate reset token
  const resetToken = user.generatePasswordResetToken();
  await user.save();

  // TODO: Send email with reset token
  // await sendPasswordResetEmail(user.email, resetToken);

  logger.info('Password reset requested', {
    userId: user._id,
    email: user.email,
  });

  return ResponseBuilder.success(
    res,
    { resetToken }, // In production, don't return token
    'If an account exists with this email, you will receive a password reset link.'
  );
});

// ======================================================
// RESET PASSWORD
// ======================================================

export const resetPassword = asyncHandler(async (req, res, next) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    throw new AppError('Token and new password are required', 400, 'VAL_001');
  }

  // Find user by reset token
  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: Date.now() },
    isDeleted: false,
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400, 'AUTH_001');
  }

  // Update password
  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.passwordChangedAt = new Date();
  await user.save();

  // Revoke all sessions
  await RefreshTokenService.globalLogout(user._id, 'Password reset');

  logger.info('Password reset successful', {
    userId: user._id,
    email: user.email,
  });

  return ResponseBuilder.success(
    res,
    null,
    'Password reset successful. Please login with your new password.'
  );
});

// ======================================================
// GET PROFILE
// ======================================================

export const getProfile = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;

  const user = await User.findById(userId).select('-password -passwordResetToken -passwordResetExpires');
  if (!user) {
    throw new AppError('User not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    user,
    'Profile retrieved successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  login,
  refreshToken,
  logout,
  changePassword,
  forgotPassword,
  resetPassword,
  getProfile,
};