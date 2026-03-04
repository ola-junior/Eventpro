import express from 'express';
import {
  createVendorProfile,
  getVendors,
  getVendor,
  updateVendor,
  getMyVendorProfile,
  uploadPortfolio as uploadPortfolioHandler,
  getVendorEarnings,
} from '../controllers/vendorController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadPortfolio } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', getVendors);
router.get('/:id', getVendor);

// Protected routes
router.post('/', protect, authorize('vendor'), createVendorProfile);
router.get('/profile/me', protect, authorize('vendor'), getMyVendorProfile);
router.put('/:id', protect, authorize('vendor', 'admin'), updateVendor);
router.post(
  '/:id/portfolio',
  protect,
  authorize('vendor'),
  uploadPortfolio,
  uploadPortfolioHandler
);
router.get('/profile/earnings', protect, authorize('vendor'), getVendorEarnings);

export default router;
