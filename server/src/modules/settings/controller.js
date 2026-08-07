/**
 * Settings Controller
 *
 * Handles dealer settings management operations.
 * Dealer Admin can manage their own dealer settings.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import DealerSetting from '../../models/DealerSetting.js';

// ======================================================
// GET SETTINGS
// ======================================================

export const getSettings = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  // Create default settings if not exists
  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
    });
  }

  return ResponseBuilder.success(
    res,
    settings,
    'Settings retrieved successfully'
  );
});

// ======================================================
// UPDATE SETTINGS
// ======================================================

export const updateSettings = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const updateData = req.body;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
      ...updateData,
    });
  } else {
    Object.assign(settings, updateData);
    await settings.save();
  }

  logger.info('Settings updated successfully', {
    dealerId,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    settings,
    'Settings updated successfully'
  );
});

// ======================================================
// UPDATE BUSINESS INFO
// ======================================================

export const updateBusinessInfo = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const businessInfo = req.body;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
      businessInfo,
    });
  } else {
    settings.businessInfo = { ...settings.businessInfo, ...businessInfo };
    await settings.save();
  }

  logger.info('Business info updated successfully', {
    dealerId,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    settings,
    'Business info updated successfully'
  );
});

// ======================================================
// UPDATE BANK DETAILS
// ======================================================

export const updateBankDetails = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const bankDetails = req.body;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
      bankDetails,
    });
  } else {
    settings.bankDetails = { ...settings.bankDetails, ...bankDetails };
    await settings.save();
  }

  logger.info('Bank details updated successfully', {
    dealerId,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    settings,
    'Bank details updated successfully'
  );
});

// ======================================================
// UPDATE INVOICE CONFIG
// ======================================================

export const updateInvoiceConfig = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const invoiceConfig = req.body;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
      invoiceConfig,
    });
  } else {
    settings.invoiceConfig = { ...settings.invoiceConfig, ...invoiceConfig };
    await settings.save();
  }

  logger.info('Invoice config updated successfully', {
    dealerId,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    settings,
    'Invoice configuration updated successfully'
  );
});

// ======================================================
// UPDATE TAX SETTINGS
// ======================================================

export const updateTaxSettings = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const taxSettings = req.body;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
      taxSettings,
    });
  } else {
    settings.taxSettings = { ...settings.taxSettings, ...taxSettings };
    await settings.save();
  }

  logger.info('Tax settings updated successfully', {
    dealerId,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    settings,
    'Tax settings updated successfully'
  );
});

// ======================================================
// UPDATE PRINT SETTINGS
// ======================================================

export const updatePrintSettings = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const printSettings = req.body;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
      printSettings,
    });
  } else {
    settings.printSettings = { ...settings.printSettings, ...printSettings };
    await settings.save();
  }

  logger.info('Print settings updated successfully', {
    dealerId,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    settings,
    'Print settings updated successfully'
  );
});

// ======================================================
// UPDATE EMAIL SETTINGS
// ======================================================

export const updateEmailSettings = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const emailSettings = req.body;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
      emailSettings,
    });
  } else {
    settings.emailSettings = { ...settings.emailSettings, ...emailSettings };
    await settings.save();
  }

  logger.info('Email settings updated successfully', {
    dealerId,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    settings,
    'Email settings updated successfully'
  );
});

// ======================================================
// UPDATE WHATSAPP SETTINGS
// ======================================================

export const updateWhatsAppSettings = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const whatsAppSettings = req.body;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
      whatsAppSettings,
    });
  } else {
    settings.whatsAppSettings = { ...settings.whatsAppSettings, ...whatsAppSettings };
    await settings.save();
  }

  logger.info('WhatsApp settings updated successfully', {
    dealerId,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    settings,
    'WhatsApp settings updated successfully'
  );
});

// ======================================================
// UPDATE SMS SETTINGS
// ======================================================

export const updateSmsSettings = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const smsSettings = req.body;

  let settings = await DealerSetting.findOne({
    dealer: dealerId,
    isDeleted: false,
  });

  if (!settings) {
    settings = await DealerSetting.create({
      dealer: dealerId,
      smsSettings,
    });
  } else {
    settings.smsSettings = { ...settings.smsSettings, ...smsSettings };
    await settings.save();
  }

  logger.info('SMS settings updated successfully', {
    dealerId,
    updatedBy: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    settings,
    'SMS settings updated successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  getSettings,
  updateSettings,
  updateBusinessInfo,
  updateBankDetails,
  updateInvoiceConfig,
  updateTaxSettings,
  updatePrintSettings,
  updateEmailSettings,
  updateWhatsAppSettings,
  updateSmsSettings,
};