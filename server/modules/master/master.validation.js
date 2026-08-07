import { z } from 'zod';

export const createMasterSchema = z.object({
  type: z.enum(['product', 'customer', 'bank', 'transport', 'state', 'hsn'], {
    errorMap: () => ({ message: 'Invalid master type' }),
  }),
  code: z.string().optional().default(''),
  name: z.string({ required_error: 'Name is required' }).min(1, 'Name is required').max(200).trim(),
  isActive: z.boolean().optional().default(true),
  product: z.object({
    hsnCode: z.string().optional().default(''),
    unit: z.string().optional().default('Nos'),
    rate: z.number().min(0).optional().default(0),
    gstRate: z.number().min(0).optional().default(0),
    description: z.string().optional().default(''),
  }).optional().default({}),
  customer: z.object({
    gstin: z.string().optional().default(''),
    phone: z.string().optional().default(''),
    address: z.string().optional().default(''),
    city: z.string().optional().default(''),
    state: z.string().optional().default(''),
    pincode: z.string().optional().default(''),
  }).optional().default({}),
});

export const updateMasterSchema = z.object({
  code: z.string().optional(),
  name: z.string().min(1).max(200).trim().optional(),
  isActive: z.boolean().optional(),
  product: z.object({
    hsnCode: z.string().optional(),
    unit: z.string().optional(),
    rate: z.number().min(0).optional(),
    gstRate: z.number().min(0).optional(),
    description: z.string().optional(),
  }).optional(),
  customer: z.object({
    gstin: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    pincode: z.string().optional(),
  }).optional(),
});