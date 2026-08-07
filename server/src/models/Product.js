import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';

// ======================================================
// VALIDATORS
// ======================================================

const HSN_REGEX = /^[0-9]{4,8}$/;
const validateHsn = (v) => !v || HSN_REGEX.test(v);

// ======================================================
// PRODUCT SPECIFICATIONS SUB-DOCUMENT
// ======================================================

const productSpecificationsSchema = new mongoose.Schema({
  enginePowerHP: { type: String, trim: true, default: null },
  enginePowerKW: { type: String, trim: true, default: null },
  fuelType: {
    type: String,
    trim: true,
    default: 'Diesel',
    enum: [null, 'Diesel', 'Petrol', 'Electric', 'Hybrid', 'CNG', 'LPG'],
  },
  transmission: { type: String, trim: true, default: null },
  driveType: { type: String, trim: true, default: null },
  emissionStandard: { type: String, trim: true, default: null },
  cubicCapacity: { type: String, trim: true, default: null },
  numberOfCylinders: { type: Number, default: null },
  coolingSystem: { type: String, trim: true, default: null },
  steeringType: { type: String, trim: true, default: null },
  brakeType: { type: String, trim: true, default: null },
  tyreSize: { type: String, trim: true, default: null },
  weight: { type: String, trim: true, default: null },
  dimensions: { type: String, trim: true, default: null },
  fuelTankCapacity: { type: String, trim: true, default: null },
}, { _id: false });

// ======================================================
// PRODUCT MEDIA SUB-DOCUMENT (Future Ready)
// ======================================================

const productMediaSchema = new mongoose.Schema({
  images: [{
    url: { type: String, trim: true, default: null },
    altText: { type: String, trim: true, default: null },
    order: { type: Number, default: 0 },
  }],
  brochureUrl: { type: String, trim: true, default: null },
  videoUrl: { type: String, trim: true, default: null },
}, { _id: false });

// ======================================================
// PRODUCT WARRANTY SUB-DOCUMENT (Future Ready)
// ======================================================

const productWarrantySchema = new mongoose.Schema({
  warrantyPeriod: { type: String, trim: true, default: null },
  warrantyType: {
    type: String,
    enum: [null, 'standard', 'extended', 'premium'],
    default: null,
  },
  warrantyDescription: { type: String, trim: true, default: null },
}, { _id: false });

// ======================================================
// PRODUCT SCHEMA
// ======================================================

const productSchema = new mongoose.Schema({
  // ======================================================
  // TENANT
  // ======================================================
  ...dealerReference,

  // ======================================================
  // IDENTITY
  // ======================================================
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    minlength: [2, 'Product name must be at least 2 characters'],
    maxlength: [120, 'Product name cannot exceed 120 characters'],
    
  },
  productCode: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
    maxlength: [30, 'Product code cannot exceed 30 characters'],
    
  },
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    trim: true,
    
  },
  modelNumber: {
    type: String,
    trim: true,
    default: null,
  },
  category: {
    type: String,
    trim: true,
    default: null,
    
  },
  subCategory: {
    type: String,
    trim: true,
    default: null,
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
  cessPercent: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  taxType: {
    type: String,
    enum: [null, 'gst', 'igst'],
    default: null,
  },

  // ======================================================
  // PRICING
  // ======================================================
  basePrice: {
    type: Number,
    required: [true, 'Base price is required'],
    min: [0.01, 'Base price must be greater than 0'],
    
  },
  purchasePrice: {
    type: Number,
    default: 0,
    min: 0,
  },
  defaultDiscountPercent: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  minimumDiscountPercent: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  maximumDiscountPercent: {
    type: Number,
    default: null,
    min: 0,
    max: 100,
  },
  currency: {
    type: String,
    trim: true,
    uppercase: true,
    default: 'INR',
  },

  // ======================================================
  // DESCRIPTION
  // ======================================================
  description: {
    type: String,
    trim: true,
    default: 'Complete with standard tools and accessories',
  },
  shortDescription: {
    type: String,
    trim: true,
    maxlength: [200, 'Short description cannot exceed 200 characters'],
    default: null,
  },
  features: [{
    feature: { type: String, trim: true },
    order: { type: Number, default: 0 },
  }],

  // ======================================================
  // SPECIFICATIONS
  // ======================================================
  specifications: { type: productSpecificationsSchema, default: () => ({}) },

  // ======================================================
  // DEFAULTS
  // ======================================================
  defaultQuantity: {
    type: Number,
    default: 1,
    min: 1,
  },
  defaultManufacturingYear: {
    type: String,
    trim: true,
    default: null,
  },
  defaultColor: {
    type: String,
    trim: true,
    default: null,
  },
  unit: {
    type: String,
    trim: true,
    default: 'Nos',
    enum: ['Nos', 'Set', 'Pair', 'Unit', 'Piece', 'Each'],
  },

  // ======================================================
  // INVENTORY (Future Ready)
  // ======================================================
  inventory: {
    openingStock: { type: Number, default: 0, min: 0 },
    currentStock: { type: Number, default: 0, min: 0 },
    minimumStockLevel: { type: Number, default: 0, min: 0 },
    maximumStockLevel: { type: Number, default: null },
    reorderPoint: { type: Number, default: null },
    location: { type: String, trim: true, default: null },
    rackNumber: { type: String, trim: true, default: null },
  },

  // ======================================================
  // DISPLAY SETTINGS
  // ======================================================
  displayOrder: {
    type: Number,
    default: 0,
    
  },
  isPopular: {
    type: Boolean,
    default: false,
    
  },
  isFeatured: {
    type: Boolean,
    default: false,
    
  },
  isNewArrival: {
    type: Boolean,
    default: false,
    
  },

  // ======================================================
  // MEDIA (Future Ready)
  // ======================================================
  media: { type: productMediaSchema, default: () => ({}) },

  // ======================================================
  // WARRANTY (Future Ready)
  // ======================================================
  warranty: { type: productWarrantySchema, default: () => ({}) },

  // ======================================================
  // ACCESSORIES (Future Ready)
  // ======================================================
  compatibleAccessories: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    name: { type: String, trim: true },
    isRequired: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  }],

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
productSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Unique constraints within dealer
productSchema.index({ dealer: 1, name: 1 }, { unique: true });
productSchema.index({ dealer: 1, productCode: 1 }, { unique: true, sparse: true });

// Compound indexes for common queries
productSchema.index({ dealer: 1, status: 1, displayOrder: 1 });
productSchema.index({ dealer: 1, brand: 1, status: 1 });
productSchema.index({ dealer: 1, category: 1, status: 1 });
productSchema.index({ dealer: 1, isActive: 1, isPopular: 1 });
productSchema.index({ dealer: 1, isActive: 1, isFeatured: 1 });

// Single-field indexes
productSchema.index({ brand: 1 });
productSchema.index({ hsnCode: 1 });
productSchema.index({ basePrice: 1 });
productSchema.index({ displayOrder: 1 });

// Soft delete filter
productSchema.index({ isDeleted: 1 });

// ======================================================
// PRE-FIND HOOKS (soft delete filter)
// ======================================================
productSchema.pre('find', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

productSchema.pre('findOne', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

productSchema.pre('findOneAndUpdate', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

// ======================================================
// METHODS
// ======================================================

productSchema.methods.getFormattedPrice = function () {
  return `₹${this.basePrice.toLocaleString('en-IN')}`;
};

productSchema.methods.getGstBreakup = function () {
  const cgst = (this.basePrice * this.gstRate) / 200; // Half of GST
  const sgst = (this.basePrice * this.gstRate) / 200; // Half of GST
  const totalGst = cgst + sgst;
  const totalPrice = this.basePrice + totalGst;

  return {
    basePrice: this.basePrice,
    cgstRate: this.gstRate / 2,
    cgstAmount: cgst,
    sgstRate: this.gstRate / 2,
    sgstAmount: sgst,
    totalGst,
    totalPrice,
  };
};

productSchema.methods.getPriceWithDiscount = function (discountPercent = null) {
  const discount = discountPercent !== null ? discountPercent : this.defaultDiscountPercent;
  const discountAmount = (this.basePrice * discount) / 100;
  const finalPrice = this.basePrice - discountAmount;

  return {
    basePrice: this.basePrice,
    discountPercent: discount,
    discountAmount,
    finalPrice,
  };
};

productSchema.methods.isInStock = function () {
  return this.inventory.currentStock > 0;
};

productSchema.methods.isLowStock = function () {
  if (this.inventory.minimumStockLevel === 0) return false;
  return this.inventory.currentStock <= this.inventory.minimumStockLevel;
};

productSchema.methods.getDisplayName = function () {
  const parts = [this.brand, this.name];
  if (this.modelNumber) {
    parts.push(`(${this.modelNumber})`);
  }
  return parts.join(' ');
};

// ======================================================
// STATICS
// ======================================================

productSchema.statics.findActiveByDealer = function (dealerId) {
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ displayOrder: 1, brand: 1, name: 1 });
};

productSchema.statics.findPopularByDealer = function (dealerId, limit = 10) {
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isPopular: true,
    isDeleted: false,
  })
    .sort({ displayOrder: 1 })
    .limit(limit);
};

productSchema.statics.findFeaturedByDealer = function (dealerId, limit = 10) {
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isFeatured: true,
    isDeleted: false,
  })
    .sort({ displayOrder: 1 })
    .limit(limit);
};

productSchema.statics.findByBrand = function (dealerId, brand) {
  return this.find({
    dealer: dealerId,
    brand: brand,
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ name: 1 });
};

productSchema.statics.search = function (dealerId, searchTerm) {
  const regex = new RegExp(searchTerm, 'i');
  return this.find({
    dealer: dealerId,
    status: STATUS.ACTIVE,
    isDeleted: false,
    $or: [
      { name: regex },
      { productCode: regex },
      { brand: regex },
      { modelNumber: regex },
      { hsnCode: regex },
    ],
  }).sort({ displayOrder: 1, name: 1 });
};

productSchema.statics.findByHsn = function (dealerId, hsnCode) {
  return this.find({
    dealer: dealerId,
    hsnCode: hsnCode.toUpperCase(),
    status: STATUS.ACTIVE,
    isDeleted: false,
  }).sort({ name: 1 });
};

export default mongoose.model('Product', productSchema);