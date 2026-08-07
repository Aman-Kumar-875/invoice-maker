import Master from '../../models/Master.js';
import { NotFoundError } from '../../middleware/errorHandler.js';

export const createMaster = async (data, dealerId) => {
  const master = await Master.create({ ...data, dealer: dealerId });
  return master;
};

export const getMaster = async (masterId, dealerId) => {
  const master = await Master.findOne({ _id: masterId, dealer: dealerId });
  if (!master) {
    throw new NotFoundError('Master record');
  }
  return master;
};

export const updateMaster = async (masterId, dealerId, updates) => {
  const master = await Master.findOne({ _id: masterId, dealer: dealerId });
  if (!master) {
    throw new NotFoundError('Master record');
  }

  Object.assign(master, updates);
  await master.save();
  return master;
};

export const listMasters = async ({ dealerId, type, page, limit, skip, search, isActive }) => {
  const filter = { dealer: dealerId };

  if (type) {
    filter.type = type;
  }

  if (isActive !== undefined && isActive !== null) {
    filter.isActive = isActive === 'true' || isActive === true;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
    ];
  }

  const [masters, total] = await Promise.all([
    Master.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Master.countDocuments(filter),
  ]);

  return { masters, total };
};

export const getActiveByType = async (dealerId, type) => {
  const masters = await Master.find({
    dealer: dealerId,
    type,
    isActive: true,
  }).sort({ name: 1 });

  return masters;
};