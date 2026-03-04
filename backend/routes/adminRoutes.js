import express from 'express';
import {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getAllEvents,
  moderateEvent,
  approveVendor,
  getPendingVendors,
  getFlaggedReviews,
  moderateReview,
  getRevenueAnalytics,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require admin access
router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/events', getAllEvents);
router.put('/events/:id/moderate', moderateEvent);
router.get('/vendors/pending', getPendingVendors);
router.put('/vendors/:id/approve', approveVendor);
router.get('/reviews/flagged', getFlaggedReviews);
router.put('/reviews/:id/moderate', moderateReview);
router.get('/analytics/revenue', getRevenueAnalytics);

export default router;
