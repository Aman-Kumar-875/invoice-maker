import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import config from '../config/index.js';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';

// ======================================================
// PASSWORD VALIDATION
// ======================================================

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,128}$/;

const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (password.length > 128) return 'Password must not exceed 128 characters';
  if (!PASSWORD_REGEX.test(password)) {
    return 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character';
  }
  return null;
};

// ======================================================
// USER SCHEMA
// ======================================================

const userSchema = new mongoose.Schema({
  // ======================================================
  // TENANT (NULL for Super Admin)
  // ======================================================
  dealer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dealer',
    default: null,
    
  },

  // ======================================================
  // ROLE & PERMISSIONS
  // ======================================================
  role: {
    type: String,
    enum: {
      values: ['super_admin', 'dealer_admin', 'invoice_user'],
      message: 'Invalid role: {VALUE}. Must be super_admin, dealer_admin, or invoice_user',
    },
    required: [true, 'Role is required'],
    default: 'invoice_user',
    
  },
  permissions: [{
    type: String,
    trim: true,
  }],

  // ======================================================
  // IDENTITY
  // ======================================================
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    minlength: [2, 'First name must be at least 2 characters'],
    maxlength: [50, 'First name cannot exceed 50 characters'],
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters'],
    default: null,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    
  },
  mobile: {
    type: String,
    required: [true, 'Mobile number is required'],
    trim: true,
    match: [/^[6-9]\d{9}$/, 'Invalid mobile number. Must be 10 digits starting with 6-9'],
    unique: true,
    
  },

  // ======================================================
  // AUTHENTICATION
  // ======================================================
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    maxlength: [128, 'Password must not exceed 128 characters'],
    select: false, // Never return in queries by default
  },
  passwordChangedAt: {
    type: Date,
    default: null,
  },
  passwordHistory: [{
    password: { type: String },
    changedAt: { type: Date, default: Date.now },
  }],

  // Password Reset
  passwordResetToken: {
    type: String,
    select: false,
    default: null,
  },
  passwordResetExpiry: {
    type: Date,
    default: null,
  },

  // ======================================================
  // SESSION TRACKING
  // ======================================================
  lastLoginAt: {
    type: Date,
    default: null,
  },
  lastLogoutAt: {
    type: Date,
    default: null,
  },
  currentSessionId: {
    type: String,
    trim: true,
    default: null,
  },
  activeSessions: [{
    sessionId: { type: String, trim: true },
    deviceInfo: { type: String, trim: true, default: null },
    ipAddress: { type: String, trim: true, default: null },
    userAgent: { type: String, trim: true, default: null },
    loggedInAt: { type: Date, default: Date.now },
    lastActivityAt: { type: Date, default: Date.now },
  }],

  // ======================================================
  // ACCOUNT SECURITY
  // ======================================================
  failedLoginAttempts: {
    type: Number,
    default: 0,
    min: 0,
    max: 10,
  },
  accountLockedUntil: {
    type: Date,
    default: null,
  },

  // ======================================================
  // VERIFICATION
  // ======================================================
  emailVerificationStatus: {
    type: Boolean,
    default: false,
  },
  emailVerificationToken: {
    type: String,
    select: false,
    default: null,
  },
  mobileVerificationStatus: {
    type: Boolean,
    default: false,
  },
  mobileVerificationOtp: {
    type: String,
    select: false,
    default: null,
  },
  mobileVerificationOtpExpiry: {
    type: Date,
    default: null,
  },

  // ======================================================
  // PROFILE
  // ======================================================
  profilePhotoUrl: {
    type: String,
    trim: true,
    default: null,
    validate: {
      validator: function (v) {
        if (!v) return true;
        return v.startsWith('https://');
      },
      message: 'Profile photo URL must use HTTPS',
    },
  },
  designation: {
    type: String,
    trim: true,
    default: null,
    enum: [null, 'owner', 'manager', 'operator', 'reception', 'sales_executive', 'accountant', 'other'],
  },
  department: {
    type: String,
    trim: true,
    default: null,
  },
  language: {
    type: String,
    trim: true,
    default: 'en',
    enum: ['en', 'hi', 'mr', 'gu', 'ta', 'te', 'kn', 'bn'],
  },
  timezone: {
    type: String,
    trim: true,
    default: 'Asia/Kolkata',
  },

  // ======================================================
  // OAUTH (Future Ready)
  // ======================================================
  oauth: {
    google: {
      id: { type: String, trim: true, default: null },
      email: { type: String, trim: true, default: null },
      accessToken: { type: String, select: false, default: null },
      refreshToken: { type: String, select: false, default: null },
      expiresAt: { type: Date, default: null },
    },
    microsoft: {
      id: { type: String, trim: true, default: null },
      email: { type: String, trim: true, default: null },
      accessToken: { type: String, select: false, default: null },
      refreshToken: { type: String, select: false, default: null },
      expiresAt: { type: Date, default: null },
    },
  },

  // ======================================================
  // TWO-FACTOR AUTHENTICATION (Future Ready)
  // ======================================================
  twoFactorEnabled: {
    type: Boolean,
    default: false,
  },
  twoFactorSecret: {
    type: String,
    select: false,
    default: null,
  },

  // ======================================================
  // STATUS
  // ======================================================
  ...statusField,

  // ======================================================
  // REMARKS
  // ======================================================
  remarks: { type: String, trim: true, default: null },

}, {
  timestamps: true,
  toJSON: {
    transform(_doc, ret) {
      delete ret.password;
      delete ret.passwordHistory;
      delete ret.passwordResetToken;
      delete ret.emailVerificationToken;
      delete ret.mobileVerificationOtp;
      delete ret.twoFactorSecret;
      delete ret.oauth;
      delete ret.__v;
      return ret;
    },
  },
});

// ======================================================
// PLUGINS
// ======================================================
userSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Compound indexes for common queries
userSchema.index({ dealer: 1, role: 1 });
userSchema.index({ dealer: 1, status: 1 });
userSchema.index({ dealer: 1, role: 1, status: 1 });

// Single-field indexes
userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ emailVerificationStatus: 1 });
userSchema.index({ accountLockedUntil: 1 });

// OAuth indexes (future)
userSchema.index({ 'oauth.google.id': 1 });
userSchema.index({ 'oauth.microsoft.id': 1 });

// ======================================================
// VIRTUALS
// ======================================================

userSchema.virtual('fullName').get(function () {
  if (this.lastName) {
    return `${this.firstName} ${this.lastName}`;
  }
  return this.firstName;
});

// ======================================================
// PRE-SAVE HOOKS
// ======================================================

userSchema.pre('save', async function (next) {
  // Hash password if modified
  if (this.isModified('password')) {
    const validationError = validatePassword(this.password);
    if (validationError) {
      return next(new Error(validationError));
    }

    const salt = await bcrypt.genSalt(config.bcrypt.saltRounds);
    this.password = await bcrypt.hash(this.password, salt);

    // Track password history (keep last 5)
    this.passwordHistory.push({
      password: this.password,
      changedAt: new Date(),
    });
    if (this.passwordHistory.length > 5) {
      this.passwordHistory = this.passwordHistory.slice(-5);
    }

    this.passwordChangedAt = new Date();
  }

  // Auto-set full name for logging
  if (this.isModified('firstName') || this.isModified('lastName')) {
    this._fullName = this.fullName;
  }

  next();
});

// ======================================================
// METHODS
// ======================================================

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.isSuperAdmin = function () {
  return this.role === 'super_admin';
};

userSchema.methods.isDealerAdmin = function () {
  return this.role === 'dealer_admin';
};

userSchema.methods.isInvoiceUser = function () {
  return this.role === 'invoice_user';
};

userSchema.methods.hasPermission = function (permission) {
  return this.permissions.includes(permission);
};

userSchema.methods.isAccountLocked = function () {
  if (!this.accountLockedUntil) return false;
  return new Date() < this.accountLockedUntil;
};

userSchema.methods.incrementFailedLogin = function () {
  this.failedLoginAttempts += 1;

  // Lock account after 5 failed attempts for 30 minutes
  if (this.failedLoginAttempts >= 5) {
    this.accountLockedUntil = new Date(Date.now() + 30 * 60 * 1000);
  }

  return this.save();
};

userSchema.methods.resetFailedLogin = function () {
  this.failedLoginAttempts = 0;
  this.accountLockedUntil = null;
  return this.save();
};

userSchema.methods.updateLastLogin = async function (sessionId, ipAddress, userAgent) {
  this.lastLoginAt = new Date();
  this.failedLoginAttempts = 0;
  this.accountLockedUntil = null;

  // Track session
  if (sessionId) {
    this.currentSessionId = sessionId;
    this.activeSessions.push({
      sessionId,
      ipAddress,
      userAgent,
      loggedInAt: new Date(),
      lastActivityAt: new Date(),
    });

    // Keep only last 5 sessions
    if (this.activeSessions.length > 5) {
      this.activeSessions = this.activeSessions.slice(-5);
    }
  }

  return this.save();
};

userSchema.methods.updateLastLogout = async function () {
  this.lastLogoutAt = new Date();
  this.currentSessionId = null;
  return this.save();
};

userSchema.methods.generatePasswordResetToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
  this.passwordResetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  return token;
};

userSchema.methods.clearPasswordResetToken = function () {
  this.passwordResetToken = null;
  this.passwordResetExpiry = null;
  return this.save();
};

userSchema.methods.generateEmailVerificationToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.emailVerificationToken = crypto.createHash('sha256').update(token).digest('hex');
  return token;
};

userSchema.methods.generateMobileVerificationOtp = function () {
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
  this.mobileVerificationOtp = otp;
  this.mobileVerificationOtpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  return otp;
};

userSchema.methods.verifyMobileOtp = function (otp) {
  if (!this.mobileVerificationOtp || !this.mobileVerificationOtpExpiry) {
    return false;
  }
  if (new Date() > this.mobileVerificationOtpExpiry) {
    return false;
  }
  if (this.mobileVerificationOtp !== otp) {
    return false;
  }
  this.mobileVerificationStatus = true;
  this.mobileVerificationOtp = null;
  this.mobileVerificationOtpExpiry = null;
  return this.save();
};

// ======================================================
// STATICS
// ======================================================

userSchema.statics.findByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase().trim() }).select('+password');
};

userSchema.statics.findByMobile = function (mobile) {
  return this.findOne({ mobile: mobile.trim() });
};

userSchema.statics.findActiveByDealer = function (dealerId) {
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ role: 1, firstName: 1 });
};

userSchema.statics.findAdminsByDealer = function (dealerId) {
  return this.find({
    dealer: dealerId,
    role: { $in: ['dealer_admin', 'invoice_user'] },
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ role: 1, firstName: 1 });
};

export default mongoose.model('User', userSchema);