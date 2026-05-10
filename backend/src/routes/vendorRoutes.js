import { Router } from 'express';
import {
  getVendorAnalytics,
  getVendorBookings,
  updateBookingStatus,
} from '../controllers/vendorController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { requireVendorProfile } from '../middleware/vendor.js';

const router = Router();

router.get(
  '/bookings',
  protect,
  authorizeRoles('vendor'),
  requireVendorProfile,
  getVendorBookings
);
router.patch(
  '/bookings/:id',
  protect,
  authorizeRoles('vendor'),
  requireVendorProfile,
  updateBookingStatus
);
router.get(
  '/analytics',
  protect,
  authorizeRoles('vendor'),
  requireVendorProfile,
  getVendorAnalytics
);

export default router;
