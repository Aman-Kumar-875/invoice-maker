import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';

// ======================================================
// FINANCE SCHEMA
// ======================================================

const financeSchema = new mongoose.Schema({
  // ======================================================
  // TENANT
  // ======================================================
  ...dealerReference,

  // ======================================================
  // IDENTITY
  // ======================================================
  name: {
    type: String,
    required: [true, 'Finance company name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [120, 'Name cannot exceed 120 characters'],
    
  },
  financeCode: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
    maxlength: [30, 'Code cannot exceed 30 characters'],
    
  },

  // ======================================================
  // CONTACT
  // ======================================================
  branch: {
    type: String,
    trim: true,
    default: null,
  },
  contactPerson: {
    type: String,
    trim: true,
    default: null,
  },
  phone: {
    type: String,
    trim: true,
    default: null,
    match: [/^[6-9]\d{9}$/, 'Invalid phone number'],
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: null,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
  },
  address: {
    type: String,
    trim: true,
    default: null,
  },

  // ======================================================
  // DISPLAY SETTINGS
  // ======================================================
  displayOrder: {
    type: Number,
    default: 0,
    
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
});

// ======================================================
// PLUGINS
// ======================================================
financeSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Unique constraints within dealer
financeSchema.index({ dealer: 1, name: 1 }, { unique: true });
financeSchema.index({ dealer: 1, financeCode: 1 }, { unique: true, sparse: true });

// Compound indexes for common queries
financeSchema.index({ dealer: 1, status: 1, displayOrder: 1 });
financeSchema.index({ dealer: 1, isActive: 1 });

// Single-field indexes
financeSchema.index({ name: 1 });
financeSchema.index({ displayOrder: 1 });

// Soft delete filter
financeSchema.index({ isDeleted: 1 });

// ======================================================
// PRE-FIND HOOKS (soft delete filter)
// ======================================================
financeSchema.pre('find', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

financeSchema.pre('findOne', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

financeSchema.pre('findOneAndUpdate', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

// ======================================================
// METHODS
// ======================================================

financeSchema.methods.getDisplayName = function () {
  const parts = [this.name];
  if (this.branch) {
    parts.push(`- ${this.branch}`);
  }
  return parts.join(' ');
};

financeSchema.methods.getContactInfo = function () {
  const info = [];
  if (this.contactPerson) info.push(this.contactPerson);
  if (this.phone) info.push(this.phone);
  if (this.email) info.push(this.email);
  return info.join(' | ');
};

// ======================================================
// STATICS
// ======================================================

financeSchema.statics.findActiveByDealer = function (dealerId) {
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ displayOrder: 1, name: 1 });
};

financeSchema.statics.search = function (dealerId, searchTerm) {
  const regex = new RegExp(searchTerm, 'i');
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
    $or: [
      { name: regex },
      { financeCode: regex },
      { branch: regex },
      { contactPerson: regex },
    ],
  }).sort({ displayOrder: 1, name: 1 });
};

export default mongoose.model('Finance', financeSchema);