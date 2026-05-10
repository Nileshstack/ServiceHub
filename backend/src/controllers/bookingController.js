import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import Vendor from '../models/Vendor.js';
import asyncHandler from '../middleware/asyncHandler.js';

const bookingPopulate = [
  {
    path: 'service',
    populate: {
      path: 'vendor',
      select: 'businessName serviceType user',
      populate: { path: 'user', select: 'name email phone' },
    },
  },
  {
    path: 'vendor',
    populate: {
      path: 'user',
      select: 'name email phone avatarUrl',
    },
  },
];

export const createBooking = asyncHandler(async (req, res) => {
  const { serviceId, scheduledDate, scheduledTime, address, notes } = req.body;
  if (!serviceId || !scheduledDate || !scheduledTime || !address) {
    res.status(400);
    throw new Error('serviceId, scheduledDate, scheduledTime, and address are required.');
  }

  const service = await Service.findById(serviceId);
  if (!service) {
    res.status(404);
    throw new Error('Service not found.');
  }

  const booking = await Booking.create({
    customer: req.user._id,
    service: service._id,
    vendor: service.vendor,
    scheduledDate: new Date(scheduledDate),
    scheduledTime,
    address,
    notes,
    status: 'Pending',
  });

  const doc = await Booking.findById(booking._id).populate(bookingPopulate);
  res.status(201).json(doc);
});

export const getCustomerBookings = asyncHandler(async (req, res) => {
  const list = await Booking.find({ customer: req.user._id })
    .sort({ createdAt: -1 })
    .populate(bookingPopulate);
  res.json(list);
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate(bookingPopulate);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found.');
  }

  const isCustomer = booking.customer.toString() === req.user._id.toString();
  let vendorMatch = false;
  if (req.user.role === 'vendor') {
    const v = await Vendor.findOne({ user: req.user._id });
    if (v && booking.vendor.toString() === v._id.toString()) vendorMatch = true;
  }

  if (!isCustomer && !vendorMatch) {
    res.status(403);
    throw new Error('Access denied.');
  }

  res.json(booking);
});
