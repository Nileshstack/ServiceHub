import { Router } from 'express';
import {
  createService,
  deleteService,
  getCategories,
  getMyServices,
  getServiceById,
  getServices,
  updateService,
} from '../controllers/serviceController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { requireVendorProfile } from '../middleware/vendor.js';

const router = Router();

router.get('/categories', getCategories);
router.get('/vendor/listings', protect, authorizeRoles('vendor'), requireVendorProfile, getMyServices);
router.post(
  '/',
  protect,
  authorizeRoles('vendor'),
  requireVendorProfile,
  createService
);
router.patch(
  '/:id',
  protect,
  authorizeRoles('vendor'),
  requireVendorProfile,
  updateService
);
router.delete(
  '/:id',
  protect,
  authorizeRoles('vendor'),
  requireVendorProfile,
  deleteService
);

router.get('/', getServices);
router.get('/:id', getServiceById);

export default router;
