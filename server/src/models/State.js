import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField } from './fragments/common.js';

// ======================================================
// STATE SCHEMA (GLOBAL MASTER)
// ======================================================
// This is a GLOBAL collection, not dealer-specific.
// Managed by Super Admin only.
// Read-only for Dealer Admin.

const stateSchema = new mongoose.Schema({
  // ======================================================
  // IDENTITY
  // ======================================================
  name: {
    type: String,
    required: [true, 'State name is required'],
    trim: true,
    minlength: [2, 'State name must be at least 2 characters'],
    maxlength: [100, 'State name cannot exceed 100 characters'],
    
  },
  stateCode: {
    type: String,
    trim: true,
    uppercase: true,
    required: [true, 'State code is required'],
    maxlength: [5, 'State code cannot exceed 5 characters'],
    
  },
  gstStateCode: {
    type: Number,
    required: [true, 'GST state code is required'],
    min: [1, 'GST state code must be between 1-99'],
    max: [99, 'GST state code must be between 1-99'],
    unique: true,
    
  },

  // ======================================================
  // GEOGRAPHY
  // ======================================================
  country: {
    type: String,
    trim: true,
    default: 'India',
    
  },
  region: {
    type: String,
    trim: true,
    default: null,
    enum: [null, 'North', 'South', 'East', 'West', 'Central', 'Northeast'],
  },
  isUnionTerritory: {
    type: Boolean,
    default: false,
    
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
stateSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Compound indexes for common queries
stateSchema.index({ status: 1, displayOrder: 1 });
stateSchema.index({ isActive: 1, country: 1 });

// Single-field indexes
stateSchema.index({ name: 1 });
stateSchema.index({ country: 1 });
stateSchema.index({ isUnionTerritory: 1 });

// Soft delete filter
stateSchema.index({ isDeleted: 1 });

// ======================================================
// PRE-FIND HOOKS (soft delete filter)
// ======================================================
stateSchema.pre('find', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

stateSchema.pre('findOne', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

stateSchema.pre('findOneAndUpdate', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

// ======================================================
// METHODS
// ======================================================

stateSchema.methods.getDisplayName = function () {
  return `${this.name} (${this.stateCode})`;
};

stateSchema.methods.getGstDisplayName = function () {
  return `${this.name} - ${this.gstStateCode.toString().padStart(2, '0')}`;
};

// ======================================================
// STATICS
// ======================================================

stateSchema.statics.findActive = function () {
  return this.find({
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ displayOrder: 1, name: 1 });
};

stateSchema.statics.findByGstCode = function (gstStateCode) {
  return this.findOne({
    gstStateCode: parseInt(gstStateCode, 10),
    status: STATUS.ACTIVE,
    isDeleted: false,
  });
};

stateSchema.statics.findByStateCode = function (stateCode) {
  return this.findOne({
    stateCode: stateCode.toUpperCase().trim(),
    status: STATUS.ACTIVE,
    isDeleted: false,
  });
};

stateSchema.statics.findByCountry = function (country) {
  return this.find({
    country: country,
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ displayOrder: 1, name: 1 });
};

stateSchema.statics.search = function (searchTerm) {
  const regex = new RegExp(searchTerm, 'i');
  return this.find({
    status: STATUS.ACTIVE,
    isDeleted: false,
    $or: [
      { name: regex },
      { stateCode: regex },
      { country: regex },
    ],
  }).sort({ displayOrder: 1, name: 1 });
};

export default mongoose.model('State', stateSchema);