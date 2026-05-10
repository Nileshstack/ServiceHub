import Vendor from '../models/Vendor.js';
import User from '../models/User.js';
import asyncHandler from '../middleware/asyncHandler.js';

export const getProfile = asyncHandler(async (req, res) => {
  const userDoc = await User.findById(req.user._id).select('-password').lean();
  const payload = { user: userDoc };
  if (userDoc.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: userDoc._id }).lean();
    if (vendor) {
      payload.vendor = {
        id: vendor._id,
        businessName: vendor.businessName,
        serviceType: vendor.serviceType,
      };
    }
  }
  res.json(payload);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatarUrl, businessName, serviceType } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found.');
  }
  if (name) user.name = name.trim();
  if (phone) user.phone = phone.trim();
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
  await user.save();

  if (user.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: user._id });
    if (vendor) {
      if (businessName) vendor.businessName = businessName.trim();
      if (serviceType) {
        const allowed = Vendor.schema.path('serviceType').enumValues;
        if (!allowed.includes(serviceType)) {
          res.status(400);
          throw new Error(`serviceType must be one of: ${allowed.join(', ')}`);
        }
        vendor.serviceType = serviceType;
      }
      await vendor.save();
    }
  }

  const userDoc = await User.findById(user._id).select('-password').lean();
  const payload = { user: userDoc };
  if (userDoc.role === 'vendor') {
    const vendorLean = await Vendor.findOne({ user: userDoc._id }).lean();
    if (vendorLean) {
      payload.vendor = {
        id: vendorLean._id,
        businessName: vendorLean.businessName,
        serviceType: vendorLean.serviceType,
      };
    }
  }
  res.json(payload);
});
