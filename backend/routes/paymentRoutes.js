import express from 'express';
import {
  createCheckoutSession,
  stripeWebhook,
  processRefund,
  getPaymentHistory,
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Stripe webhook (raw body needed)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

// Protected routes
router.post('/create-checkout', protect, createCheckoutSession);
router.post('/refund/:bookingId', protect, authorize('admin', 'planner'), processRefund);
router.get('/history', protect, getPaymentHistory);

export default router;
