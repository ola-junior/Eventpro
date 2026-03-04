import express from 'express';
import {
  createEvent,
  getEvents,
  getEvent,
  getEventById,
  updateEvent,
  deleteEvent,
  uploadEventImages as uploadImages,
  getMyEvents,
  getFeaturedEvents,
  getEventStats,
} from '../controllers/eventController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadEventImages } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', getEvents);
router.get('/featured', getFeaturedEvents);
router.get('/:slug', getEvent);
router.get('/id/:id', getEventById);

// Protected routes
router.post('/', protect, authorize('planner', 'admin'), createEvent);
router.get('/user/my-events', protect, authorize('planner', 'admin'), getMyEvents);
router.put('/:id', protect, authorize('planner', 'admin'), updateEvent);
router.delete('/:id', protect, authorize('planner', 'admin'), deleteEvent);
router.post(
  '/:id/images',
  protect,
  authorize('planner', 'admin'),
  uploadEventImages,
  uploadImages
);
router.get('/:id/stats', protect, authorize('planner', 'admin'), getEventStats);

export default router;
