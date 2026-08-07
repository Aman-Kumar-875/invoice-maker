/**
 * System Routes
 *
 * Defines all system API endpoints.
 *
 * @module routes/system
 */

import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as systemController from './system.controller.js';

const router = Router();

// ======================================================
// PUBLIC ENDPOINTS
// ======================================================

/**
 * @route   GET /api/v1/system/health
 * @desc    Get system health status
 * @access  Public
 */
router.get('/health', systemController.getHealth);

/**
 * @route   GET /api/v1/system/version
 * @desc    Get application version
 * @access  Public
 */
router.get('/version', systemController.getVersion);

// ======================================================
// ADMIN ONLY ENDPOINTS
// ======================================================

/**
 * @route   GET /api/v1/system/metrics
 * @desc    Get detailed system metrics
 * @access  Super Admin Only
 */
router.get(
  '/metrics',
  authenticate,
  authorize('system:view_metrics', 'super_admin'),
  systemController.getMetrics
);

export default router;
