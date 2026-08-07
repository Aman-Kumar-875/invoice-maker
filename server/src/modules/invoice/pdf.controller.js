/**
 * PDF Controller
 *
 * Handles PDF generation, downloading, and sharing operations.
 * Features:
 * - Dynamic PDF generation (never stored)
 * - Email sharing with PDF attachment
 * - WhatsApp integration
 * - Print history tracking
 *
 * @module controllers/pdf
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Invoice from '../../models/Invoice.js';
import AuditLog from '../../models/AuditLog.js';
import PdfHistory from '../../models/PdfHistory.js';

// ======================================================
// GENERATE PDF
// ======================================================

/**
 * POST /api/v1/invoices/:id/pdf
 * Generate PDF dynamically (returns PDF stream)
 */
export const generatePdf = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  // Get invoice
  const invoice = await Invoice.findOne({
    _id: id,
    dealer: dealerId,
    isDeleted: false,
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  // Check access for invoice_user
  if (req.user.role === 'invoice_user' && invoice.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403, 'ACCESS_DENIED');
  }

  try {
    // Generate PDF (implementation placeholder)
    // In production, use libraries like pdfkit, puppeteer, or html2pdf
    const pdfBuffer = await generateInvoicePdf(invoice);

    // Record in print history
    await PdfHistory.create({
      invoice: id,
      dealer: dealerId,
      user: userId,
      action: 'GENERATED',
      generatedAt: new Date(),
    });

    // Increment print count
    invoice.printCount = (invoice.printCount || 0) + 1;
    await invoice.save();

    // Create audit log
    await AuditLog.create({
      entityType: 'INVOICE',
      entityId: id,
      dealer: dealerId,
      user: userId,
      action: 'PDF_GENERATED',
      details: {
        message: 'PDF generated',
        printCount: invoice.printCount,
      },
    });

    logger.info('PDF generated', {
      invoiceId: id,
      dealerId,
      userId,
      printCount: invoice.printCount,
    });

    // Send PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${invoice.invoiceNumber}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (error) {
    logger.error('PDF generation failed', {
      invoiceId: id,
      error: error.message,
    });
    throw new AppError('Failed to generate PDF', 500, 'PDF_GENERATION_FAILED');
  }
});

// ======================================================
// DOWNLOAD PDF
// ======================================================

/**
 * GET /api/v1/invoices/:id/pdf
 * Download previously generated PDF
 */
export const downloadPdf = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  // Get invoice
  const invoice = await Invoice.findOne({
    _id: id,
    dealer: dealerId,
    isDeleted: false,
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  // Check access for invoice_user
  if (req.user.role === 'invoice_user' && invoice.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403, 'ACCESS_DENIED');
  }

  // Check if invoice is generated
  if (invoice.status === 'DRAFT') {
    throw new AppError('Cannot download PDF for draft invoices', 400, 'INVOICE_NOT_GENERATED');
  }

  try {
    // Generate PDF dynamically
    const pdfBuffer = await generateInvoicePdf(invoice);

    // Record in print history
    await PdfHistory.create({
      invoice: id,
      dealer: dealerId,
      user: userId,
      action: 'DOWNLOADED',
      downloadedAt: new Date(),
    });

    // Increment download count
    invoice.downloadCount = (invoice.downloadCount || 0) + 1;
    await invoice.save();

    // Create audit log
    await AuditLog.create({
      entityType: 'INVOICE',
      entityId: id,
      dealer: dealerId,
      user: userId,
      action: 'PDF_DOWNLOADED',
      details: {
        message: 'PDF downloaded',
        downloadCount: invoice.downloadCount,
      },
    });

    logger.info('PDF downloaded', {
      invoiceId: id,
      dealerId,
      userId,
    });

    // Send PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${invoice.invoiceNumber}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (error) {
    logger.error('PDF download failed', {
      invoiceId: id,
      error: error.message,
    });
    throw new AppError('Failed to download PDF', 500, 'PDF_DOWNLOAD_FAILED');
  }
});

// ======================================================
// SHARE VIA EMAIL
// ======================================================

/**
 * POST /api/v1/invoices/:id/share/email
 * Share invoice via email with PDF attachment
 */
export const shareViaEmail = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { recipientEmail } = req.body;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  // Get invoice
  const invoice = await Invoice.findOne({
    _id: id,
    dealer: dealerId,
    isDeleted: false,
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  // Check access
  if (req.user.role === 'invoice_user' && invoice.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403, 'ACCESS_DENIED');
  }

  // Check if invoice is generated
  if (invoice.status === 'DRAFT') {
    throw new AppError('Cannot share draft invoices', 400, 'INVOICE_NOT_GENERATED');
  }

  try {
    // Generate PDF
    const pdfBuffer = await generateInvoicePdf(invoice);

    // TODO: Send email with PDF attachment
    // Use email service like Nodemailer, SendGrid, etc.
    await sendEmailWithAttachment(
      recipientEmail,
      invoice,
      pdfBuffer
    );

    // Record share history
    invoice.shareHistory = invoice.shareHistory || [];
    invoice.shareHistory.push({
      method: 'EMAIL',
      recipient: recipientEmail,
      sharedAt: new Date(),
      sharedBy: userId,
    });
    await invoice.save();

    // Create audit log
    await AuditLog.create({
      entityType: 'INVOICE',
      entityId: id,
      dealer: dealerId,
      user: userId,
      action: 'INVOICE_SHARED_EMAIL',
      details: {
        message: 'Invoice shared via email',
        recipient: recipientEmail,
      },
    });

    logger.info('Invoice shared via email', {
      invoiceId: id,
      dealerId,
      userId,
      recipient: recipientEmail,
    });

    return ResponseBuilder.success(
      res,
      {
        invoiceNumber: invoice.invoiceNumber,
        sharedWith: recipientEmail,
        sharedAt: new Date(),
      },
      'Invoice shared successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    logger.error('Email sharing failed', {
      invoiceId: id,
      error: error.message,
    });
    throw new AppError('Failed to share invoice via email', 500, 'EMAIL_SHARE_FAILED');
  }
});

// ======================================================
// SHARE VIA WHATSAPP
// ======================================================

/**
 * POST /api/v1/invoices/:id/share/whatsapp
 * Share invoice via WhatsApp with PDF link
 */
export const shareViaWhatsapp = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { mobileNumber } = req.body;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  // Get invoice
  const invoice = await Invoice.findOne({
    _id: id,
    dealer: dealerId,
    isDeleted: false,
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  // Check access
  if (req.user.role === 'invoice_user' && invoice.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403, 'ACCESS_DENIED');
  }

  // Check if invoice is generated
  if (invoice.status === 'DRAFT') {
    throw new AppError('Cannot share draft invoices', 400, 'INVOICE_NOT_GENERATED');
  }

  try {
    // TODO: Send WhatsApp message with PDF link
    // Use WhatsApp Business API, Twilio, or similar service
    await sendWhatsappMessage(
      mobileNumber,
      invoice
    );

    // Record share history
    invoice.shareHistory = invoice.shareHistory || [];
    invoice.shareHistory.push({
      method: 'WHATSAPP',
      recipient: mobileNumber,
      sharedAt: new Date(),
      sharedBy: userId,
    });
    await invoice.save();

    // Create audit log
    await AuditLog.create({
      entityType: 'INVOICE',
      entityId: id,
      dealer: dealerId,
      user: userId,
      action: 'INVOICE_SHARED_WHATSAPP',
      details: {
        message: 'Invoice shared via WhatsApp',
        recipient: mobileNumber,
      },
    });

    logger.info('Invoice shared via WhatsApp', {
      invoiceId: id,
      dealerId,
      userId,
      recipient: mobileNumber,
    });

    return ResponseBuilder.success(
      res,
      {
        invoiceNumber: invoice.invoiceNumber,
        sharedWith: mobileNumber,
        sharedAt: new Date(),
        message: 'WhatsApp message queued for delivery',
      },
      'Invoice shared successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    logger.error('WhatsApp sharing failed', {
      invoiceId: id,
      error: error.message,
    });
    throw new AppError('Failed to share invoice via WhatsApp', 500, 'WHATSAPP_SHARE_FAILED');
  }
});

// ======================================================
// GET PRINT HISTORY
// ======================================================

/**
 * GET /api/v1/invoices/:id/print-history
 * Get PDF generation and print history
 */
export const getPrintHistory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  // Get invoice
  const invoice = await Invoice.findOne({
    _id: id,
    dealer: dealerId,
    isDeleted: false,
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  // Check access
  if (req.user.role === 'invoice_user' && invoice.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403, 'ACCESS_DENIED');
  }

  // Get PDF history
  const history = await PdfHistory.find({
    invoice: id,
    dealer: dealerId,
  })
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .lean();

  return ResponseBuilder.success(
    res,
    {
      invoiceNumber: invoice.invoiceNumber,
      printCount: invoice.printCount || 0,
      downloadCount: invoice.downloadCount || 0,
      shareHistory: invoice.shareHistory || [],
      events: history,
    },
    'Print history retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// HELPER FUNCTIONS
// ======================================================

/**
 * Generate PDF buffer from invoice data
 * Implementation placeholder - replace with actual PDF library
 * @param {Object} invoice - Invoice document
 * @returns {Buffer} PDF buffer
 */
const generateInvoicePdf = async (invoice) => {
  // TODO: Implement actual PDF generation using:
  // - pdfkit
  // - puppeteer
  // - html2pdf
  // - WeasyPrint
  // etc.

  // Placeholder implementation
  logger.info('PDF generation', {
    invoiceNumber: invoice.invoiceNumber,
    placeholder: true,
  });

  // Return dummy buffer for now
  return Buffer.from('PDF Content Placeholder');
};

/**
 * Send email with PDF attachment
 * @param {string} email - Recipient email
 * @param {Object} invoice - Invoice document
 * @param {Buffer} pdfBuffer - PDF buffer
 */
const sendEmailWithAttachment = async (email, invoice, pdfBuffer) => {
  // TODO: Implement email sending using:
  // - Nodemailer
  // - SendGrid
  // - AWS SES
  // - Mailgun
  // etc.

  logger.info('Email sending (placeholder)', {
    email,
    invoiceNumber: invoice.invoiceNumber,
  });
};

/**
 * Send WhatsApp message
 * @param {string} mobileNumber - Recipient mobile number
 * @param {Object} invoice - Invoice document
 */
const sendWhatsappMessage = async (mobileNumber, invoice) => {
  // TODO: Implement WhatsApp message sending using:
  // - WhatsApp Business API
  // - Twilio
  // - Infobip
  // etc.

  logger.info('WhatsApp message sending (placeholder)', {
    mobileNumber,
    invoiceNumber: invoice.invoiceNumber,
  });
};

export default {
  generatePdf,
  downloadPdf,
  shareViaEmail,
  shareViaWhatsapp,
  getPrintHistory,
};
