import mongoose from 'mongoose';

const dealerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Dealer name is required'],
      trim: true,
      maxlength: [200, 'Dealer name cannot exceed 200 characters'],
    },
    gstin: {
      type: String,
      required: [true, 'GSTIN is required'],
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format'],
    },
    address: {
      line1: { type: String, trim: true, default: '' },
      line2: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, required: [true, 'City is required'] },
      district: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, required: [true, 'State is required'] },
      pincode: { type: String, trim: true, match: [/^[1-9][0-9]{5}$/, 'Invalid pincode'] },
    },
    contact: {
      phone: { type: String, trim: true, required: [true, 'Phone is required'] },
      email: { type: String, trim: true, lowercase: true },
      website: { type: String, trim: true, default: '' },
    },
    bankDetails: {
      bankName: { type: String, trim: true, default: '' },
      branch: { type: String, trim: true, default: '' },
      accountNumber: { type: String, trim: true, default: '' },
      ifscCode: { type: String, trim: true, uppercase: true, default: '' },
      accountType: { type: String, enum: ['', 'savings', 'current'], default: '' },
    },
    invoiceConfig: {
      prefix: { type: String, trim: true, uppercase: true, default: 'INV' },
      nextNumber: { type: Number, default: 1 },
      suffix: { type: String, trim: true, uppercase: true, default: '' },
      footerText: { type: String, trim: true, default: '' },
      termsAndConditions: { type: String, trim: true, default: '' },
      defaultTransportMode: { type: String, trim: true, default: 'Road' },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

dealerSchema.index({ gstin: 1 });
dealerSchema.index({ 'contact.phone': 1 });
dealerSchema.index({ isActive: 1 });

export default mongoose.model('Dealer', dealerSchema);