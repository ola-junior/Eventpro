import express from 'express';
import {
  createBooking,
  getMyBookings,
  getBooking,
  cancelBooking,
  getEventBookings,
  validateTicket,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, createBooking);
router.get('/my-bookings', protect, getMyBookings);
router.get('/:id', protect, getBooking);
router.put('/:id/cancel', protect, cancelBooking);
router.get('/event/:eventId', protect, authorize('planner', 'admin'), getEventBookings);
router.post('/validate-ticket', protect, authorize('planner', 'admin'), validateTicket);

export default router;
