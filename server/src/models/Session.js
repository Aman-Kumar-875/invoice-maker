import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';
import crypto from 'crypto';

// ======================================================
// SESSION STATUS
// ======================================================

export const SESSION_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  REVOKED: 'REVOKED',
  LOGGED_OUT: 'LOGGED_OUT',
});

// ======================================================
// SESSION SCHEMA
// ======================================================

const sessionSchema = new mongoose.Schema({
  // ======================================================
  // USER & TENANT
  // ======================================================
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
    
  },
  dealer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dealer',
    default: null,
    
  },

  // ======================================================
  // SESSION IDENTITY
  // ======================================================
  sessionId: {
    type: String,
    required: [true, 'Session ID is required'],
    unique: true,
    trim: true,
    
  },

  // ======================================================
  // TOKENS (HASHED ONLY)
  // ======================================================
  refreshTokenHash: {
    type: String,
    required: [true, 'Refresh token hash is required'],
    select: false, // Never return in queries by default
  },
  accessTokenJti: {
    type: String,
    trim: true,
    default: null,
    
  },

  // ======================================================
  // DEVICE INFORMATION
  // ======================================================
  deviceType: {
    type: String,
    trim: true,
    default: null,
    enum: [null, 'mobile', 'tablet', 'desktop', 'laptop', 'other'],
  },
  deviceName: {
    type: String,
    trim: true,
    default: null,
  },
  browser: {
    type: String,
    trim: true,
    default: null,
  },
  operatingSystem: {
    type: String,
    trim: true,
    default: null,
  },
  userAgent: {
    type: String,
    trim: true,
    default: null,
  },

  // ======================================================
  // LOCATION
  // ======================================================
  ipAddress: {
    type: String,
    trim: true,
    default: null,
  },
  country: {
    type: String,
    trim: true,
    default: null,
  },
  city: {
    type: String,
    trim: true,
    default: null,
  },

  // ======================================================
  // TIMESTAMPS
  // ======================================================
  createdAt: {
    type: Date,
    default: Date.now,
    
  },
  lastActivity: {
    type: Date,
    default: Date.now,
    
  },
  expiresAt: {
    type: Date,
    required: [true, 'Expiry date is required'],
    
  },
  logoutAt: {
    type: Date,
    default: null,
  },

  // ======================================================
  // STATUS
  // ======================================================
  status: {
    type: String,
    enum: Object.values(SESSION_STATUS),
    default: SESSION_STATUS.ACTIVE,
    
  },

  // ======================================================
  // METADATA
  // ======================================================
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {},
  },

  // ======================================================
  // REMARKS
  // ======================================================
  remarks: { type: String, trim: true, default: null },

}, {
  timestamps: true,
  toJSON: {
    transform(_doc, ret) {
      delete ret.refreshTokenHash;
      delete ret.__v;
      return ret;
    },
  },
});

// ======================================================
// PLUGINS
// ======================================================
sessionSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Primary queries
sessionSchema.index({ user: 1, status: 1 });
sessionSchema.index({ dealer: 1, status: 1 });

// Token lookup
sessionSchema.index({ refreshTokenHash: 1 }, { unique: true, sparse: true });
sessionSchema.index({ accessTokenJti: 1 }, { unique: true, sparse: true });

// Expiry queries
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index
sessionSchema.index({ status: 1, expiresAt: 1 });

// Activity tracking
sessionSchema.index({ lastActivity: -1 });

// Soft delete filter
sessionSchema.index({ isDeleted: 1 });

// ======================================================
// PRE-FIND HOOKS (soft delete filter)
// ======================================================
sessionSchema.pre('find', function () {
  if (this.getQuery().isDeleted === undefined) this.where({ isDeleted: false });
});
sessionSchema.pre('findOne', function () {
  if (this.getQuery().isDeleted === undefined) this.where({ isDeleted: false });
});
sessionSchema.pre('findOneAndUpdate', function () {
  if (this.getQuery().isDeleted === undefined) this.where({ isDeleted: false });
});

// ======================================================
// METHODS
// ======================================================

sessionSchema.methods.isActive = function () {
  return this.status === SESSION_STATUS.ACTIVE && new Date() < this.expiresAt;
};

sessionSchema.methods.isExpired = function () {
  return new Date() > this.expiresAt;
};

sessionSchema.methods.updateActivity = function () {
  this.lastActivity = new Date();
  return this.save();
};

sessionSchema.methods.logout = function () {
  this.status = SESSION_STATUS.LOGGED_OUT;
  this.logoutAt = new Date();
  return this.save();
};

sessionSchema.methods.revoke = function (reason = null) {
  this.status = SESSION_STATUS.REVOKED;
  this.logoutAt = new Date();
  this.remarks = reason || this.remarks;
  return this.save();
};

sessionSchema.methods.markAsExpired = function () {
  this.status = SESSION_STATUS.EXPIRED;
  return this.save();
};

sessionSchema.methods.extend = function (newExpiryDate) {
  this.expiresAt = newExpiryDate;
  this.lastActivity = new Date();
  return this.save();
};

// ======================================================
// STATICS
// ======================================================

sessionSchema.statics.createSession = function ({
  userId,
  dealerId,
  sessionId,
  refreshToken,
  accessTokenJti,
  expiresIn,
  deviceInfo = {},
  ipAddress = null,
  location = {},
}) {
  const refreshTokenHash = crypto
    .createHash('sha256')
    .update(refreshToken)
    .digest('hex');

  const expiresAt = new Date();
  expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn);

  return this.create({
    user: userId,
    dealer: dealerId,
    sessionId,
    refreshTokenHash,
    accessTokenJti,
    expiresAt,
    deviceType: deviceInfo.deviceType || null,
    deviceName: deviceInfo.deviceName || null,
    browser: deviceInfo.browser || null,
    operatingSystem: deviceInfo.operatingSystem || null,
    userAgent: deviceInfo.userAgent || null,
    ipAddress,
    country: location.country || null,
    city: location.city || null,
    status: SESSION_STATUS.ACTIVE,
  });
};

sessionSchema.statics.findBySessionId = function (sessionId) {
  return this.findOne({ sessionId, status: SESSION_STATUS.ACTIVE });
};

sessionSchema.statics.findByRefreshTokenHash = function (refreshTokenHash) {
  return this.findOne({ refreshTokenHash, status: SESSION_STATUS.ACTIVE });
};

sessionSchema.statics.findActiveByUser = function (userId) {
  return this.find({
    user: userId,
    status: SESSION_STATUS.ACTIVE,
    expiresAt: { $gt: new Date() },
  }).sort({ lastActivity: -1 });
};

sessionSchema.statics.findActiveByDealer = function (dealerId) {
  return this.find({
    dealer: dealerId,
    status: SESSION_STATUS.ACTIVE,
    expiresAt: { $gt: new Date() },
  }).sort({ lastActivity: -1 });
};

sessionSchema.statics.revokeAllByUser = function (userId, reason = 'Global logout') {
  return this.updateMany(
    { user: userId, status: SESSION_STATUS.ACTIVE },
    {
      status: SESSION_STATUS.REVOKED,
      logoutAt: new Date(),
      remarks: reason,
    }
  );
};

sessionSchema.statics.revokeAllByDealer = function (dealerId, reason = 'Dealer-wide logout') {
  return this.updateMany(
    { dealer: dealerId, status: SESSION_STATUS.ACTIVE },
    {
      status: SESSION_STATUS.REVOKED,
      logoutAt: new Date(),
      remarks: reason,
    }
  );
};

sessionSchema.statics.cleanupExpired = function () {
  return this.updateMany(
    {
      status: SESSION_STATUS.ACTIVE,
      expiresAt: { $lt: new Date() },
    },
    {
      status: SESSION_STATUS.EXPIRED,
    }
  );
};

sessionSchema.statics.getUserSessionStats = function (userId) {
  return this.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        isDeleted: false,
      },
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);
};

export default mongoose.model('Session', sessionSchema);