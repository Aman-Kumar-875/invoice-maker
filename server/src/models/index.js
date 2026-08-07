/**
 * Models Index
 *
 * Import all models here for easy access throughout the application.
 * This also ensures Mongoose registers all models before use.
 */

import mongoose from 'mongoose';

import Dealer from './Dealer.js';
import User from './User.js';
import DealerSetting from './DealerSetting.js';
import InvoiceCounter from './InvoiceCounter.js';
import Product from './Product.js';
import Accessory from './Accessory.js';
import Color from './Color.js';
import Finance from './Finance.js';
import TransportMode from './TransportMode.js';
import State from './State.js';
import Session from './Session.js';
import Master from './Master.js';
import Invoice from './Invoice.js';
import AiExtraction from './AiExtraction.js';
import AuditLog from './AuditLog.js';

// ======================================================
// MODEL REGISTRY
// ======================================================

const models = {
  Dealer,
  User,
  DealerSetting,
  InvoiceCounter,
  Product,
  Accessory,
  Color,
  Finance,
  TransportMode,
  State,
  Session,
  Master,
  Invoice,
  AiExtraction,
  AuditLog,
};

// ======================================================
// HELPER FUNCTIONS
// ======================================================

/**
 * Get all registered models.
 */
export const getAllModels = () => models;

/**
 * Get a specific model by name.
 */
export const getModel = (name) => models[name];

/**
 * Check if a model exists.
 */
export const hasModel = (name) => name in models;

// ======================================================
// EXPORT INDIVIDUAL MODELS
// ======================================================

export {
  Dealer,
  User,
  DealerSetting,
  InvoiceCounter,
  Product,
  Accessory,
  Color,
  Finance,
  TransportMode,
  State,
  Session,
  Master,
  Invoice,
  AiExtraction,
  AuditLog,
};

export default models;