import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true, trim: true },
    hsnCode: { type: String, trim: true, default: '' },
    unit: { type: String, trim: true, default: 'Nos' },
    quantity: { type: Number, required: true, min: 1 },
    rate: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 },
    gstRate: { type: Number, default: 0, min: 0 },
    gstAmount: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    dealer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dealer',
      required: [true, 'Dealer reference is required'],
    },
    invoiceNumber: {
      type: String,
      required: [true, 'Invoice number is required'],
      trim: true,
      uppercase: true,
    },
    invoiceDate: {
      type: Date,
      required: [true, 'Invoice date is required'],
      default: Date.now,
    },
    // Customer details (denormalized for audit)
    customer: {
      name: { type: String, required: [true, 'Customer name is required'], trim: true },
      fatherOrHusbandName: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
      villageOrPostOffice: { type: String, trim: true, default: '' },
      tehsil: { type: String, trim: true, default: '' },
      district: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
      pincode: { type: String, trim: true, default: '' },
      mobileNumber: { type: String, trim: true, default: '' },
      gstin: { type: String, trim: true, uppercase: true, default: '' },
    },
    // Tractor details (denormalized)
    tractor: {
      manufacturer: { type: String, trim: true, default: '' },
      model: { type: String, trim: true, default: '' },
      engineNumber: { type: String, trim: true, default: '' },
      chassisNumber: { type: String, trim: true, default: '' },
      manufacturingYear: { type: String, trim: true, default: '' },
      powerKW: { type: String, trim: true, default: '' },
    },
    // Invoice items (can have multiple products)
    items: {
      type: [invoiceItemSchema],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'At least one invoice item is required',
      },
    },
    // Financial summary
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    totalGst: {
      type: Number,
      default: 0,
      min: 0,
    },
    grandTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    amountInWords: {
      type: String,
      trim: true,
      default: '',
    },
    // Additional fields
    transportMode: {
      type: String,
      trim: true,
      default: 'Road',
    },
    vehicleNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    placeOfSupply: {
      type: String,
      trim: true,
      default: '',
    },
    // AI extraction reference
    aiExtractionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AiExtraction',
      default: null,
    },
    // Status
    status: {
      type: String,
      enum: ['draft', 'final'],
      default: 'final',
    },
    // Who created/edited
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lastEditedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    editHistory: [
      {
        editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        editedAt: { type: Date, default: Date.now },
        changes: { type: String, trim: true, default: '' },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Compound unique index for dealer + invoice number
invoiceSchema.index({ dealer: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ dealer: 1, 'customer.name': 1 });
invoiceSchema.index({ dealer: 1, 'tractor.chassisNumber': 1 });
invoiceSchema.index({ dealer: 1, status: 1 });
invoiceSchema.index({ dealer: 1, createdAt: -1 });

export default mongoose.model('Invoice', invoiceSchema);