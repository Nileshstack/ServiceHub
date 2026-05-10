import { Router } from 'express';
import {
  login,
  registerCustomer,
  registerVendor,
  resendOtp,
  verifyOtp,
} from '../controllers/authController.js';

const router = Router();

router.post('/register/customer', registerCustomer);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/register/vendor', registerVendor);
router.post('/login', login);

export default router;
