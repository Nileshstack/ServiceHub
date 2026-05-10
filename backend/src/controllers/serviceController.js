import Service from '../models/Service.js';
import asyncHandler from '../middleware/asyncHandler.js';

const vendorPopulate = {
  path: 'vendor',
  select: 'businessName serviceType user',
  populate: { path: 'user', select: 'name email phone avatarUrl' },
};

export const getServices = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, sort = 'recommended' } = req.query;

  const filter = {};
  if (category && category !== 'all') filter.category = category;
  const min = minPrice !== undefined && minPrice !== '' ? Number(minPrice) : null;
  const max = maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : null;
  if (Number.isFinite(min) || Number.isFinite(max)) {
    filter.price = {};
    if (Number.isFinite(min)) filter.price.$gte = min;
    if (Number.isFinite(max)) filter.price.$lte = max;
  }
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  if (sort === 'price_desc') sortOption = { price: -1 };
  if (sort === 'rating') sortOption = { rating: -1 };

  const services = await Service.find(filter).sort(sortOption).populate(vendorPopulate);
  res.json(services);
});

export const getCategories = asyncHandler(async (_req, res) => {
  const values = Service.schema.path('category').enumValues;
  res.json(values);
});

export const getServiceById = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id).populate(vendorPopulate);
  if (!service) {
    res.status(404);
    throw new Error('Service not found.');
  }
  res.json(service);
});

export const createService = asyncHandler(async (req, res) => {
  const vendor = req.vendor;
  const { title, description, price, image, rating, category, reviewCount } = req.body;
  if (!title || !description || price == null || !image || !category) {
    res.status(400);
    throw new Error('title, description, price, image, and category are required.');
  }
  const allowed = Service.schema.path('category').enumValues;
  if (!allowed.includes(category)) {
    res.status(400);
    throw new Error(`category must be one of: ${allowed.join(', ')}`);
  }
  const service = await Service.create({
    vendor: vendor._id,
    title,
    description,
    price: Number(price),
    image,
    rating: rating != null ? Number(rating) : undefined,
    reviewCount: reviewCount != null ? Number(reviewCount) : undefined,
    category,
  });
  const populated = await Service.findById(service._id).populate(vendorPopulate);
  res.status(201).json(populated);
});

export const updateService = asyncHandler(async (req, res) => {
  const vendor = req.vendor;
  const service = await Service.findById(req.params.id);
  if (!service) {
    res.status(404);
    throw new Error('Service not found.');
  }
  if (service.vendor.toString() !== vendor._id.toString()) {
    res.status(403);
    throw new Error('You can only modify your own services.');
  }
  const fields = ['title', 'description', 'price', 'image', 'rating', 'category', 'reviewCount'];
  for (const key of fields) {
    if (req.body[key] !== undefined) {
      if (key === 'category') {
        const allowed = Service.schema.path('category').enumValues;
        if (!allowed.includes(req.body[key])) {
          res.status(400);
          throw new Error(`category must be one of: ${allowed.join(', ')}`);
        }
      }
      service[key] = ['price', 'rating', 'reviewCount'].includes(key)
        ? Number(req.body[key])
        : req.body[key];
    }
  }
  await service.save();
  const populated = await Service.findById(service._id).populate(vendorPopulate);
  res.json(populated);
});

export const deleteService = asyncHandler(async (req, res) => {
  const vendor = req.vendor;
  const service = await Service.findById(req.params.id);
  if (!service) {
    res.status(404);
    throw new Error('Service not found.');
  }
  if (service.vendor.toString() !== vendor._id.toString()) {
    res.status(403);
    throw new Error('You can only delete your own services.');
  }
  await service.deleteOne();
  res.json({ message: 'Service removed.' });
});

export const getMyServices = asyncHandler(async (req, res) => {
  const vendor = req.vendor;
  const list = await Service.find({ vendor: vendor._id })
    .sort({ createdAt: -1 })
    .populate(vendorPopulate);
  res.json(list);
});
