import Vendor from '../models/Vendor.js';
import asyncHandler from './asyncHandler.js';

export const requireVendorProfile = asyncHandler(async (req, _res, next) => {
  const vendor = await Vendor.findOne({ user: req.user._id }).populate(
    'user',
    '-password'
  );
  if (!vendor) {
    const err = new Error('Vendor profile not found.');
    err.status = 404;
    throw err;
  }
  req.vendor = vendor;
  next();
});
