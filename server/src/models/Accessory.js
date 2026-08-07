import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';

// ======================================================
// VALIDATORS
// ======================================================

const HSN_REGEX = /^[0-9]{4,8}$/;
const validateHsn = (v) => !v || HSN_REGEX.test(v);

// ======================================================
// ACCESSORY SCHEMA
// ======================================================

const accessorySchema = new mongoose.Schema({
  // ======================================================
  // TENANT
  // ======================================================
  ...dealerReference,

  // ======================================================
  // IDENTITY
  // ======================================================
  name: {
    type: String,
    required: [true, 'Accessory name is required'],
    trim: true,
    minlength: [2, 'Accessory name must be at least 2 characters'],
    maxlength: [120, 'Accessory name cannot exceed 120 characters'],
    
  },
  accessoryCode: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
    maxlength: [30, 'Accessory code cannot exceed 30 characters'],
    
  },

  // ======================================================
  // TAXATION
  // ======================================================
  hsnCode: {
    type: String,
    required: [true, 'HSN code is required'],
    trim: true,
    uppercase: true,
    validate: {
      validator: validateHsn,
      message: 'Invalid HSN code. Must be 4-8 digits',
    },
    
  },
  gstRate: {
    type: Number,
    required: [true, 'GST rate is required'],
    min: [0, 'GST rate cannot be negative'],
    max: [100, 'GST rate cannot exceed 100'],
    default: 18,
  },

  // ======================================================
  // PRICING
  // ======================================================
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0.01, 'Price must be greater than 0'],
    
  },

  // ======================================================
  // DESCRIPTION
  // ======================================================
  description: {
    type: String,
    trim: true,
    default: 'Standard accessory',
  },

  // ======================================================
  // DEFAULTS
  // ======================================================
  defaultQuantity: {
    type: Number,
    default: 1,
    min: 1,
  },
  unit: {
    type: String,
    trim: true,
    default: 'Nos',
    enum: ['Nos', 'Set', 'Pair', 'Unit', 'Piece', 'Each'],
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
accessorySchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Unique constraints within dealer
accessorySchema.index({ dealer: 1, name: 1 }, { unique: true });
accessorySchema.index({ dealer: 1, accessoryCode: 1 }, { unique: true, sparse: true });

// Compound indexes for common queries
accessorySchema.index({ dealer: 1, status: 1, displayOrder: 1 });
accessorySchema.index({ dealer: 1, isActive: 1 });

// Single-field indexes
accessorySchema.index({ hsnCode: 1 });
accessorySchema.index({ price: 1 });
accessorySchema.index({ displayOrder: 1 });

// Soft delete filter
accessorySchema.index({ isDeleted: 1 });

// ======================================================
// PRE-FIND HOOKS (soft delete filter)
// ======================================================
accessorySchema.pre('find', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

accessorySchema.pre('findOne', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

accessorySchema.pre('findOneAndUpdate', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

// ======================================================
// METHODS
// ======================================================

accessorySchema.methods.getFormattedPrice = function () {
  return `₹${this.price.toLocaleString('en-IN')}`;
};

accessorySchema.methods.getGstAmount = function () {
  return (this.price * this.gstRate) / 100;
};

accessorySchema.methods.getTotalPrice = function (quantity = null) {
  const qty = quantity !== null ? quantity : this.defaultQuantity;
  const subtotal = this.price * qty;
  const gstAmount = (subtotal * this.gstRate) / 100;
  return {
    quantity: qty,
    unitPrice: this.price,
    subtotal,
    gstRate: this.gstRate,
    gstAmount,
    total: subtotal + gstAmount,
  };
};

accessorySchema.methods.getDisplayName = function () {
  const parts = [this.name];
  if (this.accessoryCode) {
    parts.push(`(${this.accessoryCode})`);
  }
  return parts.join(' ');
};

// ======================================================
// STATICS
// ======================================================

accessorySchema.statics.findActiveByDealer = function (dealerId) {
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ displayOrder: 1, name: 1 });
};

accessorySchema.statics.search = function (dealerId, searchTerm) {
  const regex = new RegExp(searchTerm, 'i');
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
    $or: [
      { name: regex },
      { accessoryCode: regex },
      { hsnCode: regex },
    ],
  }).sort({ displayOrder: 1, name: 1 });
};

accessorySchema.statics.findByHsn = function (dealerId, hsnCode) {
  return this.find({
    dealer: dealerId,
    hsnCode: hsnCode.toUpperCase(),
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ name: 1 });
};

export default mongoose.model('Accessory', accessorySchema);