import Invoice from '../../models/Invoice.js';
import { NotFoundError } from '../../middleware/errorHandler.js';
import * as dealerService from '../dealer/dealer.service.js';

export const createInvoice = async (data, dealerId, userId) => {
  // Get and increment invoice number
  const invoiceNumber = await dealerService.getNextInvoiceNumber(dealerId);

  const invoice = await Invoice.create({
    ...data,
    dealer: dealerId,
    invoiceNumber,
    invoiceDate: data.invoiceDate ? new Date(data.invoiceDate) : new Date(),
    createdBy: userId,
    lastEditedBy: userId,
  });

  // Increment the invoice number counter
  await dealerService.incrementInvoiceNumber(dealerId);

  return invoice;
};

export const getInvoice = async (invoiceId, dealerId) => {
  const invoice = await Invoice.findOne({ _id: invoiceId, dealer: dealerId })
    .populate('createdBy', 'name email')
    .populate('lastEditedBy', 'name email');

  if (!invoice) {
    throw new NotFoundError('Invoice');
  }

  return invoice;
};

export const updateInvoice = async (invoiceId, dealerId, userId, updates) => {
  const invoice = await Invoice.findOne({ _id: invoiceId, dealer: dealerId });
  if (!invoice) {
    throw new NotFoundError('Invoice');
  }

  // Track edit history
  const changes = Object.keys(updates).join(', ');
  invoice.editHistory.push({
    editedBy: userId,
    editedAt: new Date(),
    changes: changes || 'Updated invoice',
  });

  // Apply updates
  if (updates.invoiceDate) {
    updates.invoiceDate = new Date(updates.invoiceDate);
  }

  Object.assign(invoice, updates);
  invoice.lastEditedBy = userId;

  await invoice.save();
  return invoice;
};

export const listInvoices = async ({ dealerId, page, limit, skip, search, sort }) => {
  const filter = { dealer: dealerId };

  if (search) {
    filter.$or = [
      { invoiceNumber: { $regex: search, $options: 'i' } },
      { 'customer.name': { $regex: search, $options: 'i' } },
      { 'customer.mobileNumber': { $regex: search, $options: 'i' } },
      { 'tractor.chassisNumber': { $regex: search, $options: 'i' } },
      { 'tractor.engineNumber': { $regex: search, $options: 'i' } },
    ];
  }

  const [invoices, total] = await Promise.all([
    Invoice.find(filter)
      .sort(sort || { createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-editHistory'),
    Invoice.countDocuments(filter),
  ]);

  return { invoices, total };
};

export const getInvoiceByNumber = async (invoiceNumber, dealerId) => {
  const invoice = await Invoice.findOne({ invoiceNumber, dealer: dealerId });
  if (!invoice) {
    throw new NotFoundError('Invoice');
  }
  return invoice;
};