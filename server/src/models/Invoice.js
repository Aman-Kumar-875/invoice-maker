import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';

// ======================================================
// SUB-DOCUMENT SCHEMAS
// ======================================================

/**
 * Customer snapshot - frozen at invoice creation time.
 * NEVER store Aadhaar number or Aadhaar image.
 */
const customerSnapshotSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  relationType: { type: String, trim: true, default: null, enum: [null, 'S/O', 'D/O', 'W/O', 'C/O'] },
  relationName: { type: String, trim: true, default: null },
  mobile: { type: String, trim: true, default: null, match: [/^[6-9]\d{9}$/, 'Invalid mobile'] },
  gender: { type: String, trim: true, default: null, enum: [null, 'Male', 'Female', 'Other'] },
  dob: { type: String, trim: true, default: null },
  age: { type: Number, default: null, min: 0, max: 120 },
  address: { type: String, trim: true, default: null },
  village: { type: String, trim: true, default: null },
  postOffice: { type: String, trim: true, default: null },
  tehsil: { type: String, trim: true, default: null },
  district: { type: String, trim: true, default: null },
  state: { type: String, trim: true, default: null },
  stateCode: { type: String, trim: true, uppercase: true, default: null },
  pinCode: { type: String, trim: true, default: null, match: [/^[1-9][0-9]{5}$/, 'Invalid pincode'] },
  aadhaarVerified: { type: Boolean, default: false },
}, { _id: false });

/**
 * Tractor snapshot - independent from Product Master.
 */
const tractorSnapshotSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
  productName: { type: String, required: true, trim: true },
  brand: { type: String, trim: true, default: null },
  model: { type: String, trim: true, default: null },
  description: { type: String, trim: true, default: null },
  engineNumber: { type: String, required: true, trim: true, uppercase: true },
  chassisNumber: { type: String, required: true, trim: true, uppercase: true },
  horsePower: { type: String, trim: true, default: null },
  fuelType: { type: String, trim: true, default: null },
  transmission: { type: String, trim: true, default: null },
  driveType: { type: String, trim: true, default: null },
  manufacturingYear: { type: String, trim: true, default: null },
  colorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Color', default: null },
  colorName: { type: String, trim: true, default: null },
  colorCode: { type: String, trim: true, uppercase: true, default: null },
  hsn: { type: String, trim: true, uppercase: true, default: null },
  quantity: { type: Number, required: true, min: 0.001, default: 1 },
  unit: { type: String, trim: true, default: 'Nos', enum: ['Nos', 'Set', 'Pair', 'Unit', 'Piece', 'Each'] },
}, { _id: false });

/**
 * Product line item with complete pricing snapshot.
 */
const productLineItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
  productName: { type: String, required: true, trim: true },
  brand: { type: String, trim: true, default: null },
  model: { type: String, trim: true, default: null },
  description: { type: String, trim: true, default: null },
  hsn: { type: String, trim: true, uppercase: true, default: null },
  unit: { type: String, trim: true, default: 'Nos' },
  quantity: { type: Number, required: true, min: 0.001 },
  basePrice: { type: Number, required: true, min: 0 },
  sellingPrice: { type: Number, required: true, min: 0 },
  discountType: { type: String, enum: [null, 'percentage', 'flat'], default: null },
  discountValue: { type: Number, default: 0, min: 0 },
  discountAmount: { type: Number, default: 0, min: 0 },
  taxableAmount: { type: Number, required: true, min: 0 },
  cgstRate: { type: Number, default: 0, min: 0, max: 100 },
  cgstAmount: { type: Number, default: 0, min: 0 },
  sgstRate: { type: Number, default: 0, min: 0, max: 100 },
  sgstAmount: { type: Number, default: 0, min: 0 },
  igstRate: { type: Number, default: 0, min: 0, max: 100 },
  igstAmount: { type: Number, default: 0, min: 0 },
  totalTax: { type: Number, default: 0, min: 0 },
  lineTotal: { type: Number, required: true, min: 0 },
  remarks: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Accessory line item with complete snapshot.
 */
const accessoryLineItemSchema = new mongoose.Schema({
  accessoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Accessory', default: null },
  accessoryName: { type: String, required: true, trim: true },
  hsn: { type: String, trim: true, uppercase: true, default: null },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  taxableAmount: { type: Number, required: true, min: 0 },
  cgstRate: { type: Number, default: 0, min: 0, max: 100 },
  cgstAmount: { type: Number, default: 0, min: 0 },
  sgstRate: { type: Number, default: 0, min: 0, max: 100 },
  sgstAmount: { type: Number, default: 0, min: 0 },
  igstRate: { type: Number, default: 0, min: 0, max: 100 },
  igstAmount: { type: Number, default: 0, min: 0 },
  lineTotal: { type: Number, required: true, min: 0 },
  remarks: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Finance information snapshot.
 */
const financeSnapshotSchema = new mongoose.Schema({
  financeCompanyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Finance', default: null },
  financeCompanyName: { type: String, trim: true, default: null },
  loanReference: { type: String, trim: true, default: null },
  remarks: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Payment information with multiple payment modes.
 */
const paymentSnapshotSchema = new mongoose.Schema({
  paymentMode: {
    type: String,
    enum: ['Cash', 'UPI', 'Cheque', 'Bank Transfer', 'Finance', 'Mixed'],
    default: 'Cash',
  },
  cashReceived: { type: Number, default: 0, min: 0 },
  bankReceived: { type: Number, default: 0, min: 0 },
  upiReceived: { type: Number, default: 0, min: 0 },
  chequeReceived: { type: Number, default: 0, min: 0 },
  financeReceived: { type: Number, default: 0, min: 0 },
  transactionReference: { type: String, trim: true, default: null },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Partial', 'Paid', 'Cancelled', 'Refunded'],
    default: 'Pending',
  },
  paymentDate: { type: Date, default: null },
  remarks: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Transport information snapshot.
 */
const transportSnapshotSchema = new mongoose.Schema({
  modeId: { type: mongoose.Schema.Types.ObjectId, ref: 'TransportMode', default: null },
  modeName: { type: String, trim: true, default: 'Road' },
  vehicleNumber: { type: String, trim: true, uppercase: true, default: null },
  driverName: { type: String, trim: true, default: null },
  lrNumber: { type: String, trim: true, default: null },
  dispatchDate: { type: Date, default: null },
  remarks: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Bank details snapshot from Dealer Settings.
 */
const bankSnapshotSchema = new mongoose.Schema({
  bankName: { type: String, trim: true, default: null },
  branch: { type: String, trim: true, default: null },
  accountHolder: { type: String, trim: true, default: null },
  accountNumber: { type: String, trim: true, default: null },
  ifsc: { type: String, trim: true, uppercase: true, default: null },
  upiId: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Dealer snapshot from Dealer Settings.
 */
const dealerSnapshotSchema = new mongoose.Schema({
  businessName: { type: String, trim: true, default: null },
  legalBusinessName: { type: String, trim: true, default: null },
  dealerCode: { type: String, trim: true, uppercase: true, default: null },
  gstNumber: { type: String, trim: true, uppercase: true, default: null },
  panNumber: { type: String, trim: true, uppercase: true, default: null },
  address: { type: String, trim: true, default: null },
  city: { type: String, trim: true, default: null },
  district: { type: String, trim: true, default: null },
  state: { type: String, trim: true, default: null },
  pinCode: { type: String, trim: true, default: null },
  country: { type: String, trim: true, default: 'India' },
  email: { type: String, trim: true, lowercase: true, default: null },
  mobile: { type: String, trim: true, default: null },
  website: { type: String, trim: true, default: null },
  logoUrl: { type: String, trim: true, default: null },
  stampUrl: { type: String, trim: true, default: null },
  signatureUrl: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Financial summary with complete calculations.
 */
const financialSummarySchema = new mongoose.Schema({
  subTotal: { type: Number, required: true, min: 0 },
  discountTotal: { type: Number, default: 0, min: 0 },
  taxableAmount: { type: Number, required: true, min: 0 },
  cgstTotal: { type: Number, default: 0, min: 0 },
  sgstTotal: { type: Number, default: 0, min: 0 },
  igstTotal: { type: Number, default: 0, min: 0 },
  totalTax: { type: Number, default: 0, min: 0 },
  roundOff: { type: Number, default: 0 },
  grandTotal: { type: Number, required: true, min: 0 },
  amountInWords: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * PDF snapshot for regeneration.
 */
const pdfSnapshotSchema = new mongoose.Schema({
  templateVersion: { type: String, trim: true, default: '1.0' },
  pageSize: { type: String, trim: true, default: 'A4', enum: ['A4', 'A5', 'Letter', 'Legal'] },
  orientation: { type: String, trim: true, default: 'Portrait', enum: ['Portrait', 'Landscape'] },
  marginTop: { type: Number, default: 20 },
  marginBottom: { type: Number, default: 20 },
  marginLeft: { type: Number, default: 20 },
  marginRight: { type: Number, default: 20 },
  showLogo: { type: Boolean, default: true },
  showStamp: { type: Boolean, default: false },
  showSignature: { type: Boolean, default: false },
  showBankDetails: { type: Boolean, default: true },
  showFooter: { type: Boolean, default: true },
  showTerms: { type: Boolean, default: true },
}, { _id: false });

/**
 * Audit log entry for invoice lifecycle tracking.
 */
const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ['Created', 'Updated', 'PDF Generated', 'Printed', 'Shared', 'Cancelled', 'Void', 'Payment Updated'],
  },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  performedAt: { type: Date, default: Date.now },
  ipAddress: { type: String, trim: true, default: null },
  device: { type: String, trim: true, default: null },
  remarks: { type: String, trim: true, default: null },
  changes: { type: mongoose.Schema.Types.Mixed, default: null },
}, { _id: false });

/**
 * PDF generation history.
 */
const pdfHistorySchema = new mongoose.Schema({
  generatedAt: { type: Date, default: Date.now },
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  templateVersion: { type: String, trim: true, default: '1.0' },
  downloaded: { type: Boolean, default: false },
  downloadedAt: { type: Date, default: null },
  emailed: { type: Boolean, default: false },
  emailedAt: { type: Date, default: null },
  whatsappShared: { type: Boolean, default: false },
  whatsappSharedAt: { type: Date, default: null },
  fileSize: { type: Number, default: null },
  fileName: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Sharing history entry.
 */
const shareHistorySchema = new mongoose.Schema({
  medium: {
    type: String,
    required: true,
    enum: ['Email', 'WhatsApp', 'Download', 'Print'],
  },
  recipient: { type: String, trim: true, default: null },
  sharedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sharedAt: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['Success', 'Failed', 'Pending'],
    default: 'Success',
  },
  errorMessage: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Edit history entry for invoice audit trail.
 */
const editHistorySchema = new mongoose.Schema({
  editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  editedAt: { type: Date, default: Date.now },
  ipAddress: { type: String, trim: true, default: null },
  changes: { type: String, trim: true, default: null },
  diff: { type: mongoose.Schema.Types.Mixed, default: null },
}, { _id: false });

/**
 * AI extraction metadata for analytics and audit.
 */
const aiExtractionMetadataSchema = new mongoose.Schema({
  provider: { type: String, trim: true, default: null },
  model: { type: String, trim: true, default: null },
  processedAt: { type: Date, default: null },
  processingTime: { type: Number, default: null },
  confidence: { type: Number, min: 0, max: 100, default: null },
  manualCorrections: { type: Number, default: 0, min: 0 },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  verifiedAt: { type: Date, default: null },
}, { _id: false });

// ======================================================
// MAIN INVOICE SCHEMA
// ======================================================

const invoiceSchema = new mongoose.Schema({
  ...dealerReference,

  invoiceNumber: { type: String, required: true, trim: true, uppercase: true,  },
  invoiceSequence: { type: Number, required: true, min: 1,  },
  financialYear: { type: String, required: true, trim: true,  },
  invoicePrefix: { type: String, required: true, trim: true, uppercase: true },

  version: { type: Number, default: 1, min: 1 },

  status: { type: String, enum: ['DRAFT', 'GENERATED', 'CANCELLED', 'VOID'], default: 'DRAFT',  },

  invoiceDate: { type: Date, required: true, default: Date.now,  },
  dateOfSupply: { type: Date, required: true, default: Date.now },

  customer: { type: customerSnapshotSchema, required: true },
  tractor: { type: tractorSnapshotSchema, required: true },

  products: { type: [productLineItemSchema], required: true },
  accessories: { type: [accessoryLineItemSchema], default: [] },

  finance: { type: financeSnapshotSchema, default: () => ({}) },
  payment: { type: paymentSnapshotSchema, default: () => ({}) },

  financialSummary: { type: financialSummarySchema, required: true },

  transport: { type: transportSnapshotSchema, default: () => ({}) },
  bank: { type: bankSnapshotSchema, default: () => ({}) },
  dealer: { type: dealerSnapshotSchema, default: () => ({}) },

  terms: [{ type: String, trim: true }],
  footer: {
    heading: { type: String, trim: true, default: null },
    text: { type: String, trim: true, default: null },
    authorizedDealerText: { type: String, trim: true, default: null },
  },

  pdf: { type: pdfSnapshotSchema, default: () => ({}) },

  aiExtraction: {
    extractionId: { type: mongoose.Schema.Types.ObjectId, ref: 'AiExtraction', default: null },
    metadata: { type: aiExtractionMetadataSchema, default: () => ({}) },
  },

  ewayBill: {
    number: { type: String, trim: true, default: null },
    generatedAt: { type: Date, default: null },
    validUntil: { type: Date, default: null },
  },
  irn: {
    number: { type: String, trim: true, default: null },
    generatedAt: { type: Date, default: null },
    ackNo: { type: String, trim: true, default: null },
    ackDate: { type: Date, default: null },
  },
  qrCode: {
    url: { type: String, trim: true, default: null },
    generatedAt: { type: Date, default: null },
  },

  isCancelled: { type: Boolean, default: false,  },
  cancelReason: { type: String, trim: true, default: null },
  cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  cancelledAt: { type: Date, default: null },

  isPrinted: { type: Boolean, default: false },
  printCount: { type: Number, default: 0, min: 0 },
  lastPrintedAt: { type: Date, default: null },

  isEmailed: { type: Boolean, default: false },
  lastEmailedAt: { type: Date, default: null },

  isWhatsAppShared: { type: Boolean, default: false },
  lastWhatsAppSharedAt: { type: Date, default: null },

  auditLogs: [auditLogSchema],
  pdfHistory: [pdfHistorySchema],
  shareHistory: [shareHistorySchema],
  editHistory: [editHistorySchema],

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true,  },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  lastEditedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  isDeleted: { type: Boolean, default: false,  },
  deletedAt: { type: Date, default: null },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  remarks: { type: String, trim: true, default: null },
  internalNotes: { type: String, trim: true, default: null },

}, { timestamps: true });

// ======================================================
// INDEXES
// ======================================================

// Primary query patterns
invoiceSchema.index({ dealer: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ dealer: 1, invoiceSequence: 1 });
invoiceSchema.index({ dealer: 1, financialYear: 1 });
invoiceSchema.index({ dealer: 1, createdAt: -1 });
invoiceSchema.index({ dealer: 1, invoiceDate: -1 });

// Customer search
invoiceSchema.index({ dealer: 1, 'customer.fullName': 1 });
invoiceSchema.index({ dealer: 1, 'customer.mobile': 1 });

// Tractor search
invoiceSchema.index({ dealer: 1, 'tractor.chassisNumber': 1 });
invoiceSchema.index({ dealer: 1, 'tractor.engineNumber': 1 });
invoiceSchema.index({ dealer: 1, 'tractor.productId': 1 });

// Status & payment
invoiceSchema.index({ dealer: 1, status: 1 });
invoiceSchema.index({ dealer: 1, 'payment.paymentStatus': 1 });
invoiceSchema.index({ dealer: 1, 'payment.paymentMode': 1 });
invoiceSchema.index({ dealer: 1, isCancelled: 1 });

// Financial
invoiceSchema.index({ dealer: 1, 'financialSummary.grandTotal': 1 });

// Date range queries
invoiceSchema.index({ dealer: 1, invoiceDate: 1, status: 1 });
invoiceSchema.index({ dealer: 1, financialYear: 1, status: 1 });

// AI extraction
invoiceSchema.index({ dealer: 1, 'aiExtraction.extractionId': 1 });
invoiceSchema.index({ dealer: 1, 'aiExtraction.metadata.confidence': 1 });

// Soft delete filter
invoiceSchema.index({ dealer: 1, isDeleted: 1, createdAt: -1 });

// Version tracking
invoiceSchema.index({ dealer: 1, version: 1 });

// ======================================================
// PRE-FIND HOOKS
// ======================================================

invoiceSchema.pre('find', function () {
  if (this.getQuery().isDeleted === undefined) this.where({ isDeleted: false });
});
invoiceSchema.pre('findOne', function () {
  if (this.getQuery().isDeleted === undefined) this.where({ isDeleted: false });
});
invoiceSchema.pre('findOneAndUpdate', function () {
  if (this.getQuery().isDeleted === undefined) this.where({ isDeleted: false });
});
invoiceSchema.pre('countDocuments', function () {
  if (this.getQuery().isDeleted === undefined) this.where({ isDeleted: false });
});

// ======================================================
// METHODS
// ======================================================

invoiceSchema.methods.addAuditLog = function (action, userId, ipAddress, device, remarks, changes = null) {
  this.auditLogs.push({
    action,
    performedBy: userId,
    performedAt: new Date(),
    ipAddress,
    device,
    remarks,
    changes,
  });
  return this.save();
};

invoiceSchema.methods.addPdfHistory = function (userId, options = {}) {
  this.pdfHistory.push({
    generatedAt: new Date(),
    generatedBy: userId,
    templateVersion: options.templateVersion || this.pdf.templateVersion || '1.0',
    downloaded: false,
    emailed: false,
    whatsappShared: false,
    ...options,
  });
  return this.save();
};

invoiceSchema.methods.addShareHistory = function (medium, userId, recipient = null, status = 'Success') {
  this.shareHistory.push({
    medium,
    recipient,
    sharedBy: userId,
    sharedAt: new Date(),
    status,
  });
  return this.save();
};

invoiceSchema.methods.incrementVersion = function () {
  this.version += 1;
  return this.save();
};

invoiceSchema.methods.markAsPrinted = function () {
  this.isPrinted = true;
  this.printCount += 1;
  this.lastPrintedAt = new Date();
  return this.save();
};

invoiceSchema.methods.markAsEmailed = function () {
  this.isEmailed = true;
  this.lastEmailedAt = new Date();
  return this.save();
};

invoiceSchema.methods.markAsWhatsAppShared = function () {
  this.isWhatsAppShared = true;
  this.lastWhatsAppSharedAt = new Date();
  return this.save();
};

invoiceSchema.methods.incrementManualCorrections = function () {
  if (!this.aiExtraction.metadata) this.aiExtraction.metadata = {};
  this.aiExtraction.metadata.manualCorrections = (this.aiExtraction.metadata.manualCorrections || 0) + 1;
  return this.save();
};

invoiceSchema.methods.cancel = async function (userId, reason, ipAddress, device) {
  this.status = 'CANCELLED';
  this.paymentStatus = 'Cancelled';
  this.isCancelled = true;
  this.cancelReason = reason || null;
  this.cancelledBy = userId;
  this.cancelledAt = new Date();
  this.lastEditedBy = userId;

  this.auditLogs.push({
    action: 'Cancelled',
    performedBy: userId,
    performedAt: new Date(),
    ipAddress,
    device,
    remarks: `Invoice cancelled. Reason: ${reason || 'Not specified'}`,
  });

  return this.save();
};

invoiceSchema.methods.void = async function (userId, reason, ipAddress, device) {
  this.status = 'VOID';
  this.paymentStatus = 'Cancelled';
  this.isCancelled = true;
  this.cancelReason = reason || null;
  this.cancelledBy = userId;
  this.cancelledAt = new Date();
  this.lastEditedBy = userId;

  this.auditLogs.push({
    action: 'Void',
    performedBy: userId,
    performedAt: new Date(),
    ipAddress,
    device,
    remarks: `Invoice voided. Reason: ${reason || 'Not specified'}`,
  });

  return this.save();
};

invoiceSchema.methods.addEditHistory = function (userId, changes, diff = null, ipAddress, device) {
  this.editHistory.push({
    editedBy: userId,
    editedAt: new Date(),
    changes,
    diff,
    ipAddress,
    device,
  });
  this.lastEditedBy = userId;
};

// ======================================================
// STATICS
// ======================================================

invoiceSchema.statics.findByNumber = function (dealerId, invoiceNumber) {
  return this.findOne({ dealer: dealerId, invoiceNumber: invoiceNumber.toUpperCase().trim() });
};

invoiceSchema.statics.findBySequence = function (dealerId, sequence) {
  return this.findOne({ dealer: dealerId, invoiceSequence: sequence });
};

invoiceSchema.statics.getMonthlyCount = function (dealerId, year, month) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);
  return this.countDocuments({
    dealer: dealerId,
    invoiceDate: { $gte: start, $lte: end },
    status: { $nin: ['CANCELLED', 'VOID'] },
  });
};

export default mongoose.model('Invoice', invoiceSchema);