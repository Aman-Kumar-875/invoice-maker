import * as aiService from './ai.service.js';
import { successResponse } from '../../utils/response.js';
import { logAudit } from '../../utils/auditLogger.js';

export const extract = async (req, res, next) => {
  try {
    const files = req.files;
    const aadhaarFront = files?.aadhaarFront?.[0];
    const aadhaarBack = files?.aadhaarBack?.[0];
    const chassisPlate = files?.chassisPlate?.[0];

    if (!aadhaarFront || !aadhaarBack || !chassisPlate) {
      return res.status(400).json({
        success: false,
        message: 'aadhaarFront, aadhaarBack and chassisPlate images are required',
      });
    }

    const extractedData = await aiService.extractInvoiceData({
      aadhaarFront,
      aadhaarBack,
      chassisPlate,
      dealerId: req.dealerId,
      userId: req.user._id,
    });

    await logAudit({
      action: 'ai_extraction',
      resource: 'AI Extraction',
      details: 'AI extraction completed successfully',
      req,
    });

    return successResponse(res, extractedData, 'Data extracted successfully');
  } catch (error) {
    next(error);
  }
};