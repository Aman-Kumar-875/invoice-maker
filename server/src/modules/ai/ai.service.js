/**
 * AI Service
 *
 * Handles AI-powered document extraction operations.
 * Features:
 * - Aadhaar extraction (never stores image or Aadhaar number)
 * - Chassis plate extraction
 * - Verification tracking
 * - Confidence scoring
 *
 * @module services/ai
 */

import AiExtraction from '../../models/AiExtraction.js';
import AuditLog from '../../models/AuditLog.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';

// ======================================================
// EXTRACT FROM AADHAAR SERVICE
// ======================================================

/**
 * Extract information from Aadhaar front and back images
 * @param {Buffer} aadhaarFront - Front image buffer
 * @param {Buffer} aadhaarBack - Back image buffer (optional)
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @returns {Object} Extracted data
 */
export const extractFromAadhaar = async (aadhaarFront, aadhaarBack, dealerId, userId) => {
  try {
    const startTime = Date.now();

    // TODO: Implement actual AI extraction using:
    // - Google Vision API
    // - AWS Rekognition
    // - NVIDIA Vision API
    // - Tesseract OCR
    // - Custom ML model

    // Placeholder extraction logic
    const extractedData = await callAiService(aadhaarFront, aadhaarBack);

    const processingTime = Date.now() - startTime;

    // Create extraction record
    const extraction = await AiExtraction.create({
      dealer: dealerId,
      user: userId,
      provider: 'NVIDIA', // or configured provider
      model: 'nemotron-nano-12b-v2-vl',
      documentType: 'AADHAAR',
      status: 'COMPLETED',
      extractedData: {
        fullName: extractedData.name,
        fatherName: extractedData.fatherName,
        dob: extractedData.dob,
        gender: extractedData.gender,
        address: extractedData.address,
        village: extractedData.village,
        district: extractedData.district,
        state: extractedData.state,
        pinCode: extractedData.pinCode,
        // NEVER store Aadhaar number or image reference
      },
      confidence: extractedData.confidence,
      processingTime,
      verificationStatus: 'PENDING',
    });

    // Create audit log
    await AuditLog.create({
      entityType: 'AI_EXTRACTION',
      entityId: extraction._id,
      dealer: dealerId,
      user: userId,
      action: 'AADHAAR_EXTRACTED',
      details: {
        message: 'Aadhaar data extracted successfully',
        extractionId: extraction._id,
        confidence: extraction.confidence,
      },
    });

    logger.info('Aadhaar extraction completed', {
      extractionId: extraction._id,
      dealerId,
      userId,
      confidence: extraction.confidence,
    });

    return extraction;
  } catch (error) {
    logger.error('Aadhaar extraction failed', {
      error: error.message,
      dealerId,
      userId,
    });

    // Create failed extraction log
    await AiExtraction.create({
      dealer: dealerId,
      user: userId,
      provider: 'NVIDIA',
      model: 'nemotron-nano-12b-v2-vl',
      documentType: 'AADHAAR',
      status: 'FAILED',
      error: error.message,
    });

    throw new AppError('Aadhaar extraction failed. Please try manual entry.', 500, 'AADHAAR_EXTRACTION_FAILED');
  }
};

// ======================================================
// EXTRACT FROM CHASSIS SERVICE
// ======================================================

/**
 * Extract information from chassis plate image
 * @param {Buffer} chassisImage - Chassis plate image buffer
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @returns {Object} Extracted data
 */
export const extractFromChassis = async (chassisImage, dealerId, userId) => {
  try {
    const startTime = Date.now();

    // TODO: Implement actual AI extraction
    const extractedData = await callAiService(chassisImage);

    const processingTime = Date.now() - startTime;

    // Create extraction record
    const extraction = await AiExtraction.create({
      dealer: dealerId,
      user: userId,
      provider: 'NVIDIA',
      model: 'nemotron-nano-12b-v2-vl',
      documentType: 'CHASSIS',
      status: 'COMPLETED',
      extractedData: {
        engineNumber: extractedData.engineNumber,
        chassisNumber: extractedData.chassisNumber,
        horsePower: extractedData.horsePower,
        manufacturingYear: extractedData.manufacturingYear,
      },
      confidence: extractedData.confidence,
      processingTime,
      verificationStatus: 'PENDING',
    });

    // Create audit log
    await AuditLog.create({
      entityType: 'AI_EXTRACTION',
      entityId: extraction._id,
      dealer: dealerId,
      user: userId,
      action: 'CHASSIS_EXTRACTED',
      details: {
        message: 'Chassis data extracted successfully',
        extractionId: extraction._id,
        confidence: extraction.confidence,
      },
    });

    logger.info('Chassis extraction completed', {
      extractionId: extraction._id,
      dealerId,
      userId,
      confidence: extraction.confidence,
    });

    return extraction;
  } catch (error) {
    logger.error('Chassis extraction failed', {
      error: error.message,
      dealerId,
      userId,
    });

    // Create failed extraction log
    await AiExtraction.create({
      dealer: dealerId,
      user: userId,
      provider: 'NVIDIA',
      model: 'nemotron-nano-12b-v2-vl',
      documentType: 'CHASSIS',
      status: 'FAILED',
      error: error.message,
    });

    throw new AppError('Chassis extraction failed. Please try manual entry.', 500, 'CHASSIS_EXTRACTION_FAILED');
  }
};

// ======================================================
// VERIFY EXTRACTION SERVICE
// ======================================================

/**
 * Record manual verification of extracted data
 * @param {string} extractionId - Extraction ID
 * @param {Object} verifiedData - Verified/corrected data
 * @param {Array} corrections - List of corrections made
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @returns {Object} Updated extraction record
 */
export const verifyExtraction = async (extractionId, verifiedData, corrections, dealerId, userId) => {
  try {
    // Get extraction
    const extraction = await AiExtraction.findOne({
      _id: extractionId,
      dealer: dealerId,
      isDeleted: false,
    });

    if (!extraction) {
      throw new AppError('Extraction not found', 404, 'EXTRACTION_NOT_FOUND');
    }

    if (extraction.verificationStatus === 'VERIFIED') {
      throw new AppError('Extraction already verified', 400, 'ALREADY_VERIFIED');
    }

    // Update extraction
    extraction.verifiedData = verifiedData;
    extraction.verificationStatus = 'VERIFIED';
    extraction.verifiedAt = new Date();
    extraction.verifiedBy = userId;
    extraction.correctionCount = (corrections && corrections.length) || 0;
    extraction.corrections = corrections || [];

    await extraction.save();

    // Create audit log
    await AuditLog.create({
      entityType: 'AI_EXTRACTION',
      entityId: extractionId,
      dealer: dealerId,
      user: userId,
      action: 'EXTRACTION_VERIFIED',
      details: {
        message: 'Extraction verified manually',
        extractionId,
        correctionCount: extraction.correctionCount,
        corrections: corrections || [],
      },
    });

    logger.info('Extraction verified', {
      extractionId,
      dealerId,
      userId,
      correctionCount: extraction.correctionCount,
    });

    return extraction;
  } catch (error) {
    logger.error('Extraction verification failed', {
      extractionId,
      error: error.message,
    });
    throw error;
  }
};

// ======================================================
// GET EXTRACTION STATUS SERVICE
// ======================================================

/**
 * Get extraction status and details
 * @param {string} extractionId - Extraction ID
 * @param {string} dealerId - Dealer ID
 * @returns {Object} Extraction details
 */
export const getExtractionStatus = async (extractionId, dealerId) => {
  const extraction = await AiExtraction.findOne({
    _id: extractionId,
    dealer: dealerId,
    isDeleted: false,
  })
    .populate('user', 'firstName lastName email')
    .populate('verifiedBy', 'firstName lastName email');

  if (!extraction) {
    throw new AppError('Extraction not found', 404, 'EXTRACTION_NOT_FOUND');
  }

  return extraction;
};

// ======================================================
// GET EXTRACTION HISTORY SERVICE
// ======================================================

/**
 * Get extraction history for dealer
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Filter options
 * @returns {Array} Extraction records
 */
export const getExtractionHistory = async (dealerId, filters = {}) => {
  const {
    status,
    documentType,
    verificationStatus,
    page = 1,
    limit = 20,
  } = filters;

  const filter = {
    dealer: dealerId,
    isDeleted: false,
  };

  if (status) filter.status = status;
  if (documentType) filter.documentType = documentType;
  if (verificationStatus) filter.verificationStatus = verificationStatus;

  const [extractions, total] = await Promise.all([
    AiExtraction.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('user', 'firstName lastName email')
      .lean(),
    AiExtraction.countDocuments(filter),
  ]);

  return {
    data: extractions,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ======================================================
// GET AI STATISTICS SERVICE
// ======================================================

/**
 * Get AI extraction statistics
 * @param {string} dealerId - Dealer ID
 * @returns {Object} Statistics
 */
export const getAiStats = async (dealerId) => {
  const [statusCounts, documentTypeDistribution, averageConfidence, verificationStats] = await Promise.all([
    AiExtraction.aggregate([
      { $match: { dealer: dealerId, isDeleted: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    AiExtraction.aggregate([
      { $match: { dealer: dealerId, isDeleted: false } },
      { $group: { _id: '$documentType', count: { $sum: 1 } } },
    ]),
    AiExtraction.aggregate([
      { $match: { dealer: dealerId, isDeleted: false, status: 'COMPLETED' } },
      { $group: { _id: null, avgConfidence: { $avg: '$confidence' } } },
    ]),
    AiExtraction.aggregate([
      { $match: { dealer: dealerId, isDeleted: false } },
      { $group: { _id: '$verificationStatus', count: { $sum: 1 } } },
    ]),
  ]);

  return {
    byStatus: statusCounts,
    byDocumentType: documentTypeDistribution,
    averageConfidence: averageConfidence[0]?.avgConfidence || 0,
    byVerificationStatus: verificationStats,
  };
};

// ======================================================
// HELPER FUNCTIONS
// ======================================================

/**
 * Call AI service to extract data from image
 * Placeholder for actual AI integration
 * @param {Buffer} image - Image buffer
 * @param {Buffer} imageSecondary - Optional second image
 * @returns {Object} Extracted data
 */
const callAiService = async (image, imageSecondary = null) => {
  // TODO: Implement actual AI service call
  // This is a placeholder implementation

  logger.debug('AI service call (placeholder)', {
    imageSize: image?.length,
    hasSecondaryImage: !!imageSecondary,
  });

  // Return mock data
  return {
    name: 'John Doe',
    fatherName: 'Richard Doe',
    dob: '1990-01-15',
    gender: 'Male',
    address: '123 Main Street',
    village: 'Sample Village',
    district: 'Sample District',
    state: 'Sample State',
    pinCode: '123456',
    engineNumber: 'ENG123456',
    chassisNumber: 'CHS789012',
    horsePower: '50HP',
    manufacturingYear: '2023',
    confidence: 0.95,
  };
};

export default {
  extractFromAadhaar,
  extractFromChassis,
  verifyExtraction,
  getExtractionStatus,
  getExtractionHistory,
  getAiStats,
};
