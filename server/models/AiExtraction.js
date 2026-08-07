import mongoose from 'mongoose';

const aiExtractionSchema = new mongoose.Schema(
  {
    dealer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dealer',
      required: [true, 'Dealer reference is required'],
    },
    // We store only structured extracted data, NOT images
    extractedData: {
      customer: {
        name: { type: String, trim: true, default: null },
        fatherOrHusbandName: { type: String, trim: true, default: null },
        dateOfBirth: { type: String, trim: true, default: null },
        gender: { type: String, trim: true, default: null },
        mobileNumber: { type: String, trim: true, default: null },
        address: { type: String, trim: true, default: null },
        villageOrPostOffice: { type: String, trim: true, default: null },
        tehsil: { type: String, trim: true, default: null },
        district: { type: String, trim: true, default: null },
        state: { type: String, trim: true, default: null },
        pincode: { type: String, trim: true, default: null },
      },
      tractor: {
        manufacturer: { type: String, trim: true, default: null },
        model: { type: String, trim: true, default: null },
        engineNumber: { type: String, trim: true, default: null },
        chassisNumber: { type: String, trim: true, default: null },
        manufacturingYear: { type: String, trim: true, default: null },
        powerKW: { type: String, trim: true, default: null },
      },
    },
    // Raw AI response for debugging (no images, no aadhaar numbers)
    rawResponse: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['success', 'failed'],
      default: 'success',
    },
    errorMessage: {
      type: String,
      default: null,
    },
    // Track which user performed extraction
    extractedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

aiExtractionSchema.index({ dealer: 1, createdAt: -1 });
aiExtractionSchema.index({ dealer: 1, status: 1 });

export default mongoose.model('AiExtraction', aiExtractionSchema);