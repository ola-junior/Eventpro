import express from 'express';
import {
  createEventReview,
  createVendorReview,
  getEventReviews,
  getVendorReviews,
  updateReview,
  deleteReview,
  markHelpful,
  flagReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/event/:eventId', getEventReviews);
router.get('/vendor/:vendorId', getVendorReviews);

// Protected routes
router.post('/event/:eventId', protect, createEventReview);
router.post('/vendor/:vendorId', protect, createVendorReview);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);
router.post('/:id/helpful', protect, markHelpful);
router.post('/:id/flag', protect, flagReview);

export default router;
