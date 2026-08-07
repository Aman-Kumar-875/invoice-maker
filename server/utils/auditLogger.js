import AuditLog from '../models/AuditLog.js';

/**
 * Log an audit event.
 * @param {Object} params
 * @param {string} params.action - The action performed
 * @param {string} [params.resource] - Resource type (e.g., 'Invoice', 'User')
 * @param {string} [params.resourceId] - Resource ID
 * @param {string} [params.details] - Description of the change
 * @param {Object} [params.req] - Express request object to extract user/dealer/IP
 */
export const logAudit = async ({ action, resource = '', resourceId = null, details = '', req = null }) => {
  try {
    await AuditLog.create({
      dealer: req?.user?.dealer?._id || req?.dealerId || null,
      user: req?.user?._id || null,
      action,
      resource,
      resourceId,
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress || '',
      userAgent: req?.headers?.['user-agent'] || '',
    });
  } catch (error) {
    // Audit logging should never break the main flow
    console.error('Audit log error:', error.message);
  }
};