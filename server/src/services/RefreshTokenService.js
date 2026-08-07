/**
 * Refresh Token Lifecycle Service
 *
 * Implements secure refresh token rotation with comprehensive security checks.
 * Prevents replay attacks and ensures secure session continuity.
 */

import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import config from '../config/index.js';
import Session from '../models/Session.js';
import User from '../models/User.js';
import { SESSION_STATUS } from '../models/Session.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import logger from '../logger/index.js';

// ======================================================
// CONSTANTS
// ======================================================

const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60; // 7 days in seconds
const ACCESS_TOKEN_EXPIRY = 15 * 60; // 15 minutes in seconds

// ======================================================
// REFRESH TOKEN SERVICE
// ======================================================

class RefreshTokenService {
  // ======================================================
  // ISSUE TOKENS (LOGIN)
  // ======================================================

  /**
   * Issue new access and refresh tokens on login.
   *
   * @param {Object} user - User document
   * @param {Object} deviceInfo - Device information
   * @param {String} ipAddress - Client IP address
   * @param {Object} location - Geo location data
   * @returns {Promise<Object>} Tokens and session info
   */
  static async issueTokens(user, deviceInfo = {}, ipAddress = null, location = {}) {
    try {
      // Generate tokens
      const sessionId = crypto.randomBytes(32).toString('hex');
      const accessTokenJti = crypto.randomBytes(16).toString('hex');
      const refreshToken = crypto.randomBytes(64).toString('hex');
      const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

      // Create JWT payload
      const accessTokenPayload = {
        userId: user._id,
        dealerId: user.dealer,
        role: user.role,
        sessionId,
        jti: accessTokenJti,
      };

      // Sign access token
      const accessToken = jwt.sign(accessTokenPayload, config.jwt.secret, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
        issuer: config.jwt.issuer,
        audience: config.jwt.audience,
      });

      // Create session in database
      const session = await Session.createSession({
        userId: user._id,
        dealerId: user.dealer,
        sessionId,
        refreshToken,
        accessTokenJti,
        expiresIn: REFRESH_TOKEN_EXPIRY,
        deviceInfo,
        ipAddress,
        location,
      });

      logger.info('Tokens issued successfully', {
        userId: user._id,
        sessionId,
        deviceType: deviceInfo.deviceType,
      });

      return {
        accessToken,
        refreshToken,
        expiresIn: ACCESS_TOKEN_EXPIRY,
        sessionId,
        user: {
          id: user._id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          dealerId: user.dealer,
        },
      };
    } catch (error) {
      logger.error('Failed to issue tokens', { error: error.message, userId: user._id });
      throw new AppError('Failed to issue tokens', 500, 'TOKEN_ISSUE_FAILED');
    }
  }

  // ======================================================
  // REFRESH TOKENS (TOKEN ROTATION)
  // ======================================================

  /**
   * Refresh access token using refresh token.
   * Implements token rotation - old refresh token is invalidated.
   *
   * @param {String} refreshToken - Raw refresh token from client
   * @param {String} deviceInfo - Device information
   * @param {String} ipAddress - Client IP address
   * @returns {Promise<Object>} New tokens
   */
  static async refreshTokens(refreshToken, deviceInfo = {}, ipAddress = null) {
    const transaction = await Session.startSession();
    transaction.startTransaction();

    try {
      // 1. Hash the refresh token
      const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

      // 2. Find session by refresh token hash
      const session = await Session.findByRefreshTokenHash(refreshTokenHash).session(transaction);

      if (!session) {
        logger.warn('Refresh token not found', { ipAddress });
        throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
      }

      // 3. Validate session status
      if (session.status !== SESSION_STATUS.ACTIVE) {
        logger.warn('Session not active', { sessionId: session.sessionId, status: session.status });
        throw new AppError('Session is not active', 401, 'SESSION_NOT_ACTIVE');
      }

      // 4. Check if session expired
      if (session.isExpired()) {
        await session.markAsExpired().session(transaction);
        await transaction.commit();
        logger.warn('Session expired', { sessionId: session.sessionId });
        throw new AppError('Session expired', 401, 'SESSION_EXPIRED');
      }

      // 5. Verify user still exists and is active
      const user = await User.findById(session.user).session(transaction);
      if (!user) {
        logger.warn('User not found for session', { sessionId: session.sessionId });
        throw new AppError('User not found', 401, 'USER_NOT_FOUND');
      }

      if (user.status !== 'ACTIVE' || user.isDeleted) {
        logger.warn('User not active', { userId: user._id, status: user.status });
        throw new AppError('User account is not active', 401, 'USER_NOT_ACTIVE');
      }

      // 6. Verify dealer still exists and is active (if not super admin)
      if (user.dealer && !user.isSuperAdmin()) {
        const Dealer = (await import('../models/Dealer.js')).default;
        const dealer = await Dealer.findById(session.dealer).session(transaction);
        if (!dealer || dealer.status !== 'ACTIVE' || dealer.isDeleted) {
          logger.warn('Dealer not active', { dealerId: session.dealer });
          throw new AppError('Dealer account is not active', 401, 'DEALER_NOT_ACTIVE');
        }
      }

      // 7. Generate new tokens (TOKEN ROTATION)
      const newAccessTokenJti = crypto.randomBytes(16).toString('hex');
      const newRefreshToken = crypto.randomBytes(64).toString('hex');
      const newRefreshTokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');

      // 8. Create new access token
      const accessTokenPayload = {
        userId: user._id,
        dealerId: user.dealer,
        role: user.role,
        sessionId: session.sessionId,
        jti: newAccessTokenJti,
      };

      const newAccessToken = jwt.sign(accessTokenPayload, config.jwt.secret, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
        issuer: config.jwt.issuer,
        audience: config.jwt.audience,
      });

      // 9. Invalidate old refresh token by updating session
      session.refreshTokenHash = newRefreshTokenHash;
      session.accessTokenJti = newAccessTokenJti;
      session.lastActivity = new Date();
      session.expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY * 1000);
      await session.save({ session: transaction });

      // 10. Commit transaction
      await transaction.commit();

      logger.info('Tokens refreshed successfully', {
        sessionId: session.sessionId,
        userId: user._id,
      });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresIn: ACCESS_TOKEN_EXPIRY,
        sessionId: session.sessionId,
        user: {
          id: user._id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          dealerId: user.dealer,
        },
      };
    } catch (error) {
      await transaction.abort();
      logger.error('Token refresh failed', { error: error.message, ipAddress });
      throw error;
    } finally {
      transaction.endSession();
    }
  }

  // ======================================================
  // VALIDATE ACCESS TOKEN
  // ======================================================

  /**
   * Validate access token and check session.
   *
   * @param {String} accessToken - JWT access token
   * @returns {Promise<Object>} Decoded payload
   */
  static async validateAccessToken(accessToken) {
    try {
      // 1. Verify JWT signature
      const decoded = jwt.verify(accessToken, config.jwt.secret, {
        issuer: config.jwt.issuer,
        audience: config.jwt.audience,
      });

      // 2. Check if session exists and is active
      const session = await Session.findOne({
        sessionId: decoded.sessionId,
        status: SESSION_STATUS.ACTIVE,
        expiresAt: { $gt: new Date() },
      });

      if (!session) {
        logger.warn('Session not found or expired', { sessionId: decoded.sessionId });
        throw new AppError('Session expired', 401, 'SESSION_EXPIRED');
      }

      // 3. Verify JTI matches
      if (session.accessTokenJti !== decoded.jti) {
        logger.warn('JTI mismatch', { sessionId: decoded.sessionId });
        throw new AppError('Invalid token', 401, 'INVALID_TOKEN');
      }

      // 4. Update last activity
      await session.updateActivity();

      return decoded;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Access token validation failed', { error: error.message });
      throw new AppError('Invalid access token', 401, 'INVALID_ACCESS_TOKEN');
    }
  }

  // ======================================================
  // REVOKE SESSION
  // ======================================================

  /**
   * Revoke a specific session.
   *
   * @param {String} sessionId - Session ID to revoke
   * @param {String} reason - Revocation reason
   * @returns {Promise<Boolean>} Success status
   */
  static async revokeSession(sessionId, reason = 'Manual revocation') {
    const session = await Session.findBySessionId(sessionId);
    if (!session) {
      return false;
    }

    await session.revoke(reason);
    logger.info('Session revoked', { sessionId, reason });
    return true;
  }

  // ======================================================
  // LOGOUT
  // ======================================================

  /**
   * Logout from a specific session.
   *
   * @param {String} sessionId - Session ID to logout
   * @returns {Promise<Boolean>} Success status
   */
  static async logout(sessionId) {
    const session = await Session.findBySessionId(sessionId);
    if (!session) {
      return false;
    }

    await session.logout();
    logger.info('Session logged out', { sessionId });
    return true;
  }

  // ======================================================
  // GLOBAL LOGOUT
  // ======================================================

  /**
   * Revoke all sessions for a user.
   *
   * @param {String} userId - User ID
   * @param {String} reason - Revocation reason
   * @returns {Promise<Number>} Number of sessions revoked
   */
  static async globalLogout(userId, reason = 'Global logout') {
    const result = await Session.revokeAllByUser(userId, reason);
    logger.info('Global logout', { userId, count: result.modifiedCount });
    return result.modifiedCount;
  }

  // ======================================================
  // CLEANUP
  // ======================================================

  /**
   * Cleanup expired sessions (run periodically).
   *
   * @returns {Promise<Number>} Number of sessions cleaned up
   */
  static async cleanupExpiredSessions() {
    const result = await Session.cleanupExpired();
    logger.info('Expired sessions cleaned up', { count: result.modifiedCount });
    return result.modifiedCount;
  }

  // ======================================================
  // VALIDATE REFRESH TOKEN (for middleware)
  // ======================================================

  /**
   * Validate refresh token without rotation (for validation only).
   *
   * @param {String} refreshToken - Raw refresh token
   * @returns {Promise<Object>} Session and user info
   */
  static async validateRefreshToken(refreshToken) {
    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const session = await Session.findByRefreshTokenHash(refreshTokenHash);
    if (!session) {
      throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }

    if (session.status !== SESSION_STATUS.ACTIVE) {
      throw new AppError('Session not active', 401, 'SESSION_NOT_ACTIVE');
    }

    if (session.isExpired()) {
      await session.markAsExpired();
      throw new AppError('Session expired', 401, 'SESSION_EXPIRED');
    }

    const user = await User.findById(session.user);
    if (!user || user.status !== 'ACTIVE' || user.isDeleted) {
      throw new AppError('User not active', 401, 'USER_NOT_ACTIVE');
    }

    return { session, user };
  }
}

// ======================================================
// EXPORT
// ======================================================

export default RefreshTokenService;