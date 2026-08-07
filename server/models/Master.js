import mongoose from 'mongoose';

const masterSchema = new mongoose.Schema(
  {
    dealer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dealer',
      required: [true, 'Dealer reference is required'],
    },
    type: {
      type: String,
      enum: {
        values: [
          'product',
          'customer',
          'bank',
          'transport',
          'state',
          'hsn',
        ],
        message: 'Invalid master type: {VALUE}',
      },
      required: [true, 'Master type is required'],
      index: true,
    },
    code: {
      type: String,
      trim: true,
      default: '',
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Product-specific fields
    product: {
      hsnCode: { type: String, trim: true, default: '' },
      unit: { type: String, trim: true, default: 'Nos' },
      rate: { type: Number, default: 0, min: 0 },
      gstRate: { type: Number, default: 0, min: 0 },
      description: { type: String, trim: true, default: '' },
    },
    // Customer-specific fields
    customer: {
      gstin: { type: String, trim: true, uppercase: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
      pincode: { type: String, trim: true, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

masterSchema.index({ dealer: 1, type: 1, name: 1 });
masterSchema.index({ dealer: 1, type: 1, isActive: 1 });
masterSchema.index({ dealer: 1, type: 1, 'customer.gstin': 1 });

export default mongoose.model('Master', masterSchema);