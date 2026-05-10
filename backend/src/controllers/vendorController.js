import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import asyncHandler from '../middleware/asyncHandler.js';

const bookingPopulate = [
  {
    path: 'customer',
    select: '-password',
  },
  {
    path: 'service',
    populate: {
      path: 'vendor',
      select: 'businessName serviceType',
      populate: { path: 'user', select: 'name phone email' },
    },
  },
];

const canVendorSetStatus = (current, next) => {
  if (current === next) return true;
  if (next === 'Cancelled') {
    return ['Pending', 'Accepted', 'In Progress'].includes(current);
  }
  const allowed = {
    Pending: ['Accepted'],
    Accepted: ['In Progress'],
    'In Progress': ['Delivered'],
  };
  return allowed[current]?.includes(next) === true;
};

export const getVendorBookings = asyncHandler(async (req, res) => {
  const vendor = req.vendor;
  const { status } = req.query;
  const query = { vendor: vendor._id };
  if (status && status !== 'all') query.status = status;

  const list = await Booking.find(query).sort({ createdAt: -1 }).populate(bookingPopulate);
  res.json(list);
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const vendor = req.vendor;
  const { status } = req.body;
  if (!status) {
    res.status(400);
    throw new Error('status is required.');
  }

  const booking = await Booking.findById(req.params.id).populate(bookingPopulate);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found.');
  }

  if (booking.vendor.toString() !== vendor._id.toString()) {
    res.status(403);
    throw new Error('This booking belongs to another vendor.');
  }

  const validStatuses = Booking.schema.path('status').enumValues;
  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error(`Invalid status. Use one of: ${validStatuses.join(', ')}`);
  }

  if (!canVendorSetStatus(booking.status, status)) {
    res.status(400);
    throw new Error(`Cannot change status from "${booking.status}" to "${status}".`);
  }

  booking.status = status;
  await booking.save();
  const updated = await Booking.findById(booking._id).populate(bookingPopulate);
  res.json(updated);
});

export const getVendorAnalytics = asyncHandler(async (req, res) => {
  const vendor = req.vendor;
  const bookings = await Booking.find({ vendor: vendor._id });
  const services = await Service.find({ vendor: vendor._id });

  const totals = bookings.reduce(
    (acc, b) => {
      acc.all += 1;
      if (b.status === 'Pending') acc.pending += 1;
      if (b.status === 'Delivered') acc.completed += 1;
      return acc;
    },
    { all: 0, pending: 0, completed: 0 }
  );

  const delivered = bookings.filter((b) => b.status === 'Delivered');
  let earnings = 0;
  for (const d of delivered) {
    const s = await Service.findById(d.service);
    if (s && s.price != null) earnings += s.price;
  }

  res.json({
    totals: {
      totalBookings: totals.all,
      pendingBookings: totals.pending,
      completedBookings: totals.completed,
    },
    earnings,
    listings: services.length,
  });
});
