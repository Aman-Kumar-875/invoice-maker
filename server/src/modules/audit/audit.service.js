/**
 * Audit Service
 *
 * Core business logic for audit logging and retrieval.
 * Tracks all system activities for compliance and debugging.
 *
 * @module services/audit
 */

import AuditLog from '../../models/AuditLog.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';

// ======================================================
// LIST AUDIT LOGS
// ======================================================

/**
 * Get audit logs with filters
 * @param {string} dealerId - Dealer ID
 * @param {string} userRole - User role
 * @param {Object} filters - Filter options
 * @returns {Array} Audit logs
 */
export const getAuditLogs = async (dealerId, userRole, filters = {}) => {
  const {
    user,
    module,
    action,
    fromDate,
    toDate,
    limit = 50,
    skip = 0,
  } = filters;

  const query = { isDeleted: false };

  // Dealer admins see only their own dealer logs
  if (userRole !== 'super_admin') {
    query.dealer = dealerId;
  }

  // Apply filters
  if (user) {
    query.user = user;
  }
  if (module) {
    query.module = module;
  }
  if (action) {
    query.action = action;
  }

  // Date range filter
  if (fromDate || toDate) {
    query.timestamp = {};
    if (fromDate) query.timestamp.$gte = new Date(fromDate);
    if (toDate) query.timestamp.$lte = new Date(toDate);
  }

  try {
    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate('user', 'firstName lastName email')
        .populate('dealer', 'dealerName')
        .select(
          'timestamp user dealer module action entityType entityId ipAddress deviceInfo description isDeleted'
        )
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(Math.min(parseInt(limit), 100))
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    const formatted = logs.map((log) => ({
      id: log._id,
      timestamp: log.timestamp,
      user: `${log.user?.firstName} ${log.user?.lastName}`,
      userEmail: log.user?.email,
      dealer: log.dealer?.dealerName,
      module: log.module,
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      ip: log.ipAddress,
      device: log.deviceInfo,
      description: log.description,
    }));

    logger.info('Audit logs retrieved', {
      dealerId,
      count: logs.length,
    });

    return {
      logs: formatted,
      pagination: {
        total,
        limit: Math.min(parseInt(limit), 100),
        skip: parseInt(skip),
        hasMore: skip + logs.length < total,
      },
    };
  } catch (error) {
    logger.error('Failed to get audit logs', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// GET SINGLE AUDIT LOG
// ======================================================

/**
 * Get complete audit event details
 * @param {string} auditId - Audit log ID
 * @param {string} dealerId - Dealer ID
 * @param {string} userRole - User role
 * @returns {Object} Complete audit event
 */
export const getAuditLogDetail = async (auditId, dealerId, userRole) => {
  try {
    const query = { _id: auditId, isDeleted: false };

    // Dealer admins see only their own dealer logs
    if (userRole !== 'super_admin') {
      query.dealer = dealerId;
    }

    const log = await AuditLog.findOne(query)
      .populate('user', 'firstName lastName email phone')
      .populate('dealer', 'dealerName dealerCode')
      .lean();

    if (!log) {
      throw new AppError('Audit log not found', 404, 'AUDIT_NOT_FOUND');
    }

    logger.info('Audit log detail retrieved', {
      auditId,
      dealerId,
    });

    return {
      id: log._id,
      timestamp: log.timestamp,
      user: {
        name: `${log.user?.firstName} ${log.user?.lastName}`,
        email: log.user?.email,
        phone: log.user?.phone,
      },
      dealer: {
        name: log.dealer?.dealerName,
        code: log.dealer?.dealerCode,
      },
      module: log.module,
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      network: {
        ip: log.ipAddress,
        device: log.deviceInfo,
        userAgent: log.userAgent,
      },
      changes: log.changes,
      description: log.description,
      status: log.status,
      remarks: log.remarks,
    };
  } catch (error) {
    logger.error('Failed to get audit log detail', {
      error: error.message,
      auditId,
    });
    throw error;
  }
};

// ======================================================
// GET AUDIT SUMMARY
// ======================================================

/**
 * Get audit summary statistics
 * @param {string} dealerId - Dealer ID
 * @param {string} userRole - User role
 * @param {Object} filters - Filter options
 * @returns {Object} Audit summary
 */
export const getAuditSummary = async (dealerId, userRole, filters = {}) => {
  const { fromDate, toDate, module } = filters;

  const query = { isDeleted: false };

  if (userRole !== 'super_admin') {
    query.dealer = dealerId;
  }

  if (fromDate || toDate) {
    query.timestamp = {};
    if (fromDate) query.timestamp.$gte = new Date(fromDate);
    if (toDate) query.timestamp.$lte = new Date(toDate);
  }

  if (module) {
    query.module = module;
  }

  try {
    const [
      totalActions,
      actionsByModule,
      actionsByUser,
      failedActions,
      recentActions,
    ] = await Promise.all([
      AuditLog.countDocuments(query),
      AuditLog.aggregate([
        { $match: query },
        { $group: { _id: '$module', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      AuditLog.aggregate([
        { $match: query },
        { $group: { _id: '$user', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      AuditLog.countDocuments({ ...query, status: 'FAILED' }),
      AuditLog.find(query)
        .select('timestamp module action user')
        .sort({ timestamp: -1 })
        .limit(10)
        .lean(),
    ]);

    return {
      summary: {
        totalActions,
        failedActions,
        successRate: totalActions > 0 ? (((totalActions - failedActions) / totalActions) * 100).toFixed(2) : 0,
      },
      byModule: actionsByModule,
      topUsers: actionsByUser,
      recentActivity: recentActions,
    };
  } catch (error) {
    logger.error('Failed to get audit summary', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

export default {
  getAuditLogs,
  getAuditLogDetail,
  getAuditSummary,
};
