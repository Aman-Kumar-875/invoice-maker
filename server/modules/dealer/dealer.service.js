import Dealer from '../../models/Dealer.js';
import { NotFoundError } from '../../middleware/errorHandler.js';

export const createDealer = async (data) => {
  const dealer = await Dealer.create(data);
  return dealer;
};

export const getDealer = async (dealerId) => {
  const dealer = await Dealer.findById(dealerId);
  if (!dealer) {
    throw new NotFoundError('Dealer');
  }
  return dealer;
};

export const updateDealer = async (dealerId, updates) => {
  const dealer = await Dealer.findById(dealerId);
  if (!dealer) {
    throw new NotFoundError('Dealer');
  }

  Object.assign(dealer, updates);
  await dealer.save();
  return dealer;
};

export const listDealers = async ({ page, limit, skip, search }) => {
  const filter = {};

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { gstin: { $regex: search, $options: 'i' } },
      { 'contact.phone': { $regex: search, $options: 'i' } },
    ];
  }

  const [dealers, total] = await Promise.all([
    Dealer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Dealer.countDocuments(filter),
  ]);

  return { dealers, total };
};

export const getNextInvoiceNumber = async (dealerId) => {
  const dealer = await Dealer.findById(dealerId);
  if (!dealer) {
    throw new NotFoundError('Dealer');
  }

  const { prefix, nextNumber, suffix } = dealer.invoiceConfig;
  const number = nextNumber.toString().padStart(5, '0');
  const invoiceNumber = `${prefix}${number}${suffix}`;

  return invoiceNumber;
};

export const incrementInvoiceNumber = async (dealerId) => {
  await Dealer.findByIdAndUpdate(dealerId, {
    $inc: { 'invoiceConfig.nextNumber': 1 },
  });
};

export const updateInvoiceConfig = async (dealerId, config) => {
  const dealer = await Dealer.findById(dealerId);
  if (!dealer) {
    throw new NotFoundError('Dealer');
  }

  Object.assign(dealer.invoiceConfig, config);
  await dealer.save();
  return dealer;
};