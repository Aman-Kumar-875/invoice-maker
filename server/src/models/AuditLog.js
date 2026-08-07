import mongoose from 'mongoose';
import { dealerReference } from './fragments/common.js';

/**
 * Audit Log
 *
 * Immutable log of all significant actions in the system.
 * Used for:
 * - Compliance
 * - Security audits
 * - User activity tracking
 * - Debugging
 * - Analytics
 *
 * This collection will grow very large. Plan for archival.
 */
const auditLogSchema = new mongoose.Schema({
  // ======================================================
  // TENANT
  // ======================================================
  ...dealerReference,

  // ======================================================
  // WHO
  // ======================================================
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    
  },
  userEmail: {
    type: String,
    trim: true,
    default: null,
  },
  userName: {
    type: String,
    trim: true,
    default: null,
  },
  userRole: {
    type: String,
    trim: true,
    default: null,
  },

  // ======================================================
  // WHAT
  // ======================================================
  action: {
    type: String,
    required: [true, 'Action is required'],
    trim: true,
    enum: {
      values: [
        'login',
        'logout',
        'login_failed',
        'create_invoice',
        'edit_invoice',
        'view_invoice',
        'download_invoice',
        'cancel_invoice',
        'mark_paid',
        'ai_extraction',
        'create_master',
        'edit_master',
        'delete_master',
        'create_user',
        'edit_user',
        'deactivate_user',
        'change_password',
        'update_settings',
        'update_dealer',
        'export_data',
        'import_data',
      ],
      message: 'Invalid action: {VALUE}',
    },
    
  },
  resource: {
    type: String,
    trim: true,
    default: null,
    
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
    
  },

  // ======================================================
  // DETAILS
  // ======================================================
  description: {
    type: String,
    trim: true,
    default: null,
  },
  changes: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {},
  },

  // ======================================================
  // CONTEXT
  // ======================================================
  ipAddress: {
    type: String,
    trim: true,
    default: null,
  },
  userAgent: {
    type: String,
    trim: true,
    default: null,
  },
  sessionId: {
    type: String,
    trim: true,
    default: null,
  },
  requestId: {
    type: String,
    trim: true,
    default: null,
  },

  // ======================================================
  // RESULT
  // ======================================================
  result: {
    type: String,
    enum: ['success', 'failure', 'error'],
    default: 'success',
  },
  errorMessage: {
    type: String,
    trim: true,
    default: null,
  },

  // ======================================================
  // TIMING
  // ======================================================
  duration: {
    type: Number, // milliseconds
    default: null,
  },

}, {
  timestamps: true,
  // Disable soft delete plugin - audit logs must never be deleted
  // They are immutable records
});

// ======================================================
// INDEXES
// ======================================================

// Primary query: audit trail for a dealer
auditLogSchema.index({ dealer: 1, createdAt: -1 });

// User activity
auditLogSchema.index({ user: 1, createdAt: -1 });

// Action-based queries
auditLogSchema.index({ dealer: 1, action: 1, createdAt: -1 });

// Resource tracking
auditLogSchema.index({ resource: 1, resourceId: 1 });

// Time-based queries for reporting
auditLogSchema.index({ createdAt: -1 });

// Session tracking
auditLogSchema.index({ sessionId: 1 });

// Compound index for common queries
auditLogSchema.index({ dealer: 1, action: 1, user: 1, createdAt: -1 });

// ======================================================
// METHODS
// ======================================================

auditLogSchema.methods.isSuccess = function () {
  return this.result === 'success';
};

auditLogSchema.methods.isFailure = function () {
  return this.result === 'failure' || this.result === 'error';
};

// ======================================================
// STATICS
// ======================================================

auditLogSchema.statics.logAction = function ({
  dealerId,
  userId,
  userEmail,
  userName,
  userRole,
  action,
  resource,
  resourceId,
  description,
  changes,
  metadata,
  ipAddress,
  userAgent,
  sessionId,
  requestId,
  result = 'success',
  errorMessage,
  duration,
}) {
  return this.create({
    dealer: dealerId,
    user: userId,
    userEmail,
    userName,
    userRole,
    action,
    resource,
    resourceId,
    description,
    changes,
    metadata,
    ipAddress,
    userAgent,
    sessionId,
    requestId,
    result,
    errorMessage,
    duration,
  });
};

auditLogSchema.statics.getUserActivity = function (userId, limit = 50) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit);
};

auditLogSchema.statics.getDealerActivity = function (dealerId, { action, startDate, endDate, page = 1, limit = 20 }) {
  const filter = { dealer: dealerId };

  if (action) {
    filter.action = action;
  }

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  return this.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

export default mongoose.model('AuditLog', auditLogSchema);