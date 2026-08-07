import { z } from 'zod';

export const createDealerSchema = z.object({
  name: z
    .string({ required_error: 'Dealer name is required' })
    .min(1, 'Dealer name is required')
    .max(200, 'Dealer name cannot exceed 200 characters')
    .trim(),
  gstin: z
    .string({ required_error: 'GSTIN is required' })
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format')
    .transform((v) => v.toUpperCase().trim()),
  address: z.object({
    line1: z.string().optional().default(''),
    line2: z.string().optional().default(''),
    city: z.string({ required_error: 'City is required' }).min(1, 'City is required').trim(),
    district: z.string().optional().default(''),
    state: z.string({ required_error: 'State is required' }).min(1, 'State is required').trim(),
    pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Invalid pincode').optional().or(z.literal('')),
  }),
  contact: z.object({
    phone: z.string({ required_error: 'Phone is required' }).min(1, 'Phone is required').trim(),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    website: z.string().optional().default(''),
  }),
  bankDetails: z.object({
    bankName: z.string().optional().default(''),
    branch: z.string().optional().default(''),
    accountNumber: z.string().optional().default(''),
    ifscCode: z.string().optional().default(''),
    accountType: z.enum(['', 'savings', 'current']).optional().default(''),
  }).optional().default({}),
  invoiceConfig: z.object({
    prefix: z.string().optional().default('INV'),
    suffix: z.string().optional().default(''),
    footerText: z.string().optional().default(''),
    termsAndConditions: z.string().optional().default(''),
    defaultTransportMode: z.string().optional().default('Road'),
  }).optional().default({}),
});

export const updateDealerSchema = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  address: z.object({
    line1: z.string().optional(),
    line2: z.string().optional(),
    city: z.string().min(1).trim().optional(),
    district: z.string().optional(),
    state: z.string().min(1).trim().optional(),
    pincode: z.string().regex(/^[1-9][0-9]{5}$/).optional().or(z.literal('')),
  }).optional(),
  contact: z.object({
    phone: z.string().min(1).trim().optional(),
    email: z.string().email().optional().or(z.literal('')),
    website: z.string().optional(),
  }).optional(),
  bankDetails: z.object({
    bankName: z.string().optional(),
    branch: z.string().optional(),
    accountNumber: z.string().optional(),
    ifscCode: z.string().optional(),
    accountType: z.enum(['', 'savings', 'current']).optional(),
  }).optional(),
  invoiceConfig: z.object({
    prefix: z.string().optional(),
    suffix: z.string().optional(),
    footerText: z.string().optional(),
    termsAndConditions: z.string().optional(),
    defaultTransportMode: z.string().optional(),
  }).optional(),
  isActive: z.boolean().optional(),
});