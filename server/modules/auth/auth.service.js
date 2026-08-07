import jwt from 'jsonwebtoken';
import config from '../../config/index.js';
import User from '../../models/User.js';
import Dealer from '../../models/Dealer.js';
import { UnauthorizedError, NotFoundError } from '../../middleware/errorHandler.js';

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiry,
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId, type: 'refresh' }, config.jwt.secret, {
    expiresIn: config.jwt.refreshExpiry,
  });
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password').populate('dealer');
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (!user.isActive) {
    throw new UnauthorizedError('Account is deactivated. Contact your administrator.');
  }

  if (user.dealer && !user.dealer.isActive) {
    throw new UnauthorizedError('Dealer account is deactivated. Contact support.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Update last login
  user.lastLoginAt = new Date();
  await user.save();

  const token = generateToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  return {
    user: user.toJSON(),
    token,
    refreshToken,
  };
};

export const getProfile = async (userId) => {
  const user = await User.findById(userId).populate('dealer');
  if (!user) {
    throw new NotFoundError('User');
  }
  return user;
};

export const createUser = async ({ name, email, phone, password, role, dealerId }) => {
  // Check if dealer exists
  const dealer = await Dealer.findById(dealerId);
  if (!dealer) {
    throw new NotFoundError('Dealer');
  }

  // Check if email already exists
  const existing = await User.findOne({ email });
  if (existing) {
    throw new UnauthorizedError('Email already registered');
  }

  const user = await User.create({
    dealer: dealerId,
    name,
    email,
    phone,
    password,
    role,
  });

  return user;
};

export const updateUser = async (userId, updates) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User');
  }

  Object.assign(user, updates);
  await user.save();
  return user;
};

export const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new NotFoundError('User');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  return true;
};

export const listUsers = async ({ dealerId, page, limit, skip, search }) => {
  const filter = { dealer: dealerId };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return { users, total };
};