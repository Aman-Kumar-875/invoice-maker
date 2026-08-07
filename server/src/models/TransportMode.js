import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';

// ======================================================
// TRANSPORT MODE SCHEMA
// ======================================================

const transportModeSchema = new mongoose.Schema({
  // ======================================================
  // TENANT
  // ======================================================
  ...dealerReference,

  // ======================================================
  // IDENTITY
  // ======================================================
  name: {
    type: String,
    required: [true, 'Transport mode name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters'],
    
  },
  modeCode: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
    maxlength: [10, 'Code cannot exceed 10 characters'],
    
  },

  // ======================================================
  // SETTINGS
  // ======================================================
  isDefault: {
    type: Boolean,
    default: false,
    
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
transportModeSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Unique constraints within dealer
transportModeSchema.index({ dealer: 1, name: 1 }, { unique: true });
transportModeSchema.index({ dealer: 1, modeCode: 1 }, { unique: true, sparse: true });

// Compound indexes for common queries
transportModeSchema.index({ dealer: 1, status: 1, displayOrder: 1 });
transportModeSchema.index({ dealer: 1, isActive: 1, isDefault: 1 });

// Single-field indexes
transportModeSchema.index({ isDefault: 1 });

// Soft delete filter
transportModeSchema.index({ isDeleted: 1 });

// ======================================================
// PRE-FIND HOOKS (soft delete filter)
// ======================================================
transportModeSchema.pre('find', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

transportModeSchema.pre('findOne', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

transportModeSchema.pre('findOneAndUpdate', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

// ======================================================
// METHODS
// ======================================================

transportModeSchema.methods.getDisplayName = function () {
  const parts = [this.name];
  if (this.modeCode) {
    parts.push(`(${this.modeCode})`);
  }
  return parts.join(' ');
};

// ======================================================
// STATICS
// ======================================================

transportModeSchema.statics.findActiveByDealer = function (dealerId) {
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ displayOrder: 1, name: 1 });
};

transportModeSchema.statics.findDefaultByDealer = function (dealerId) {
  return this.findOne({
    dealer: dealerId,
    isDefault: true,
    status: STATUS.ACTIVE,
    isDeleted: false,
  });
};

transportModeSchema.statics.search = function (dealerId, searchTerm) {
  const regex = new RegExp(searchTerm, 'i');
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
    $or: [
      { name: regex },
      { modeCode: regex },
    ],
  }).sort({ displayOrder: 1, name: 1 });
};

export default mongoose.model('TransportMode', transportModeSchema);