import { Router } from 'express';
import {
  createBooking,
  getBookingById,
  getCustomerBookings,
} from '../controllers/bookingController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, authorizeRoles('customer'), createBooking);
router.get('/me', protect, authorizeRoles('customer'), getCustomerBookings);
router.get('/:id', protect, getBookingById);

export default router;
