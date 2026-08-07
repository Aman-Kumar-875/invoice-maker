import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';

// ======================================================
// COLOR SCHEMA
// ======================================================

const colorSchema = new mongoose.Schema({
  // ======================================================
  // TENANT
  // ======================================================
  ...dealerReference,

  // ======================================================
  // IDENTITY
  // ======================================================
  name: {
    type: String,
    required: [true, 'Color name is required'],
    trim: true,
    minlength: [2, 'Color name must be at least 2 characters'],
    maxlength: [50, 'Color name cannot exceed 50 characters'],
    
  },
  colorCode: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
    validate: {
      validator: function (v) {
        if (!v) return true;
        return /^#[0-9A-F]{6}$/i.test(v);
      },
      message: 'Invalid HEX color format. Expected #RRGGBB',
    },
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
colorSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Unique constraints within dealer
colorSchema.index({ dealer: 1, name: 1 }, { unique: true });

// Compound indexes for common queries
colorSchema.index({ dealer: 1, status: 1, displayOrder: 1 });
colorSchema.index({ dealer: 1, isActive: 1 });

// Single-field indexes
colorSchema.index({ displayOrder: 1 });

// Soft delete filter
colorSchema.index({ isDeleted: 1 });

// ======================================================
// PRE-FIND HOOKS (soft delete filter)
// ======================================================
colorSchema.pre('find', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

colorSchema.pre('findOne', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

colorSchema.pre('findOneAndUpdate', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

// ======================================================
// METHODS
// ======================================================

colorSchema.methods.getDisplayName = function () {
  const parts = [this.name];
  if (this.colorCode) {
    parts.push(`(${this.colorCode})`);
  }
  return parts.join(' ');
};

// ======================================================
// STATICS
// ======================================================

colorSchema.statics.findActiveByDealer = function (dealerId) {
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ displayOrder: 1, name: 1 });
};

colorSchema.statics.search = function (dealerId, searchTerm) {
  const regex = new RegExp(searchTerm, 'i');
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
    $or: [
      { name: regex },
      { colorCode: regex },
    ],
  }).sort({ displayOrder: 1, name: 1 });
};

export default mongoose.model('Color', colorSchema);