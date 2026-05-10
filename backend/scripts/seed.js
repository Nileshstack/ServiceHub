import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';
import Vendor from '../src/models/Vendor.js';
import Service from '../src/models/Service.js';
import Booking from '../src/models/Booking.js';

dotenv.config();

const imagesByCategory = {
  'Home Cleaning':
    'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
  'AC Repair':
    'https://images.unsplash.com/photo-1631545298709-6926d9d6d9c4?auto=format&fit=crop&w=900&q=80',
  Plumbing:
    'https://images.unsplash.com/photo-1585704032915-c340066ca188?auto=format&fit=crop&w=900&q=80',
  Electrician:
    'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80',
  'Car Wash':
    'https://images.unsplash.com/photo-1520340351474-49680eaceb38?auto=format&fit=crop&w=900&q=80',
  'Beauty Services':
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80',
};

const sampleServices = [
  {
    category: 'Home Cleaning',
    title: 'Premium Home Deep Clean',
    description:
      'Full home sanitization, kitchen degrease, bathroom polish, and floor treatment from trained professionals.',
    price: 1299,
    rating: 4.8,
    reviewCount: 214,
  },
  {
    category: 'AC Repair',
    title: 'Split AC Service & Gas Refill',
    description:
      'Complete AC health check, jet cleaning, gas top-up, and performance calibration for summer-ready cooling.',
    price: 649,
    rating: 4.6,
    reviewCount: 132,
  },
  {
    category: 'Plumbing',
    title: 'Emergency Plumbing Visit',
    description:
      'Leak detection, tap & valve replacement, and drain unclogging with same-day priority slots.',
    price: 499,
    rating: 4.5,
    reviewCount: 98,
  },
  {
    category: 'Electrician',
    title: 'Home Electrical Safety Audit',
    description:
      'MCB check, earthing test, switchboard inspection, and minor repairs with warranty-backed parts.',
    price: 799,
    rating: 4.7,
    reviewCount: 156,
  },
  {
    category: 'Car Wash',
    title: 'Studio Car Detailing',
    description:
      'Exterior foam wash, interior vacuum, dashboard conditioning, and tire dressing at your doorstep.',
    price: 899,
    rating: 4.9,
    reviewCount: 301,
  },
  {
    category: 'Beauty Services',
    title: 'Salon-at-Home Glow Package',
    description:
      'Facial, manicure, pedicure, and hair spa using premium products with disposable hygiene kits.',
    price: 1499,
    rating: 4.8,
    reviewCount: 188,
  },
];

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Set MONGODB_URI in backend/.env before seeding.');
    process.exit(1);
  }
  await mongoose.connect(uri);
  console.log('Connected. Resetting collections...');

  await Promise.all([
    Booking.deleteMany({}),
    Service.deleteMany({}),
    Vendor.deleteMany({}),
    User.deleteMany({}),
  ]);

  const password = await bcrypt.hash('Password123!', 12);

  const customer = await User.create({
    name: 'Riya Sharma',
    email: 'customer@servicehub.demo',
    phone: '+91 98765 43210',
    password,
    role: 'customer',
    isEmailVerified: true,
  });

  const vendorUsers = await User.insertMany([
    {
      name: 'Arjun Mehta',
      email: 'vendor.clean@servicehub.demo',
      phone: '+91 91234 56780',
      password,
      role: 'vendor',
      isEmailVerified: true,
    },
    {
      name: 'Neha Kapoor',
      email: 'vendor.tech@servicehub.demo',
      phone: '+91 99887 76655',
      password,
      role: 'vendor',
      isEmailVerified: true,
    },
  ]);

  const vendors = await Vendor.insertMany([
    {
      user: vendorUsers[0]._id,
      businessName: 'SparkleNest Hygiene Co.',
      serviceType: 'Home Cleaning',
    },
    {
      user: vendorUsers[1]._id,
      businessName: 'CoolBreeze Systems',
      serviceType: 'AC Repair',
    },
  ]);

  const extraVendor = await User.create({
    name: 'Kabir Singh',
    email: 'vendor.multi@servicehub.demo',
    phone: '+91 90909 09090',
    password,
    role: 'vendor',
    isEmailVerified: true,
  });

  const multiVendorProfile = await Vendor.create({
    user: extraVendor._id,
    businessName: 'FixIt All Services',
    serviceType: 'Plumbing',
  });

  vendors.push(multiVendorProfile);

  const vendorByCategory = {};
  vendors.forEach((v) => {
    vendorByCategory[v.serviceType] = v;
  });

  const fallbackVendor = vendors[0];

  const servicesPayload = sampleServices.map((s) => {
    const vendor = vendorByCategory[s.category] || fallbackVendor;
    return {
      vendor: vendor._id,
      title: s.title,
      description: s.description,
      price: s.price,
      rating: s.rating,
      reviewCount: s.reviewCount,
      category: s.category,
      image: imagesByCategory[s.category],
    };
  });

  await Service.insertMany(servicesPayload);

  const serviceDocs = await Service.find({});
  const firstService =
    serviceDocs.find((srv) => sampleServices.some((s) => s.title === srv.title)) ||
    serviceDocs[0];

  if (!firstService) {
    console.warn('No services created — skipping booking seed.');
  } else {
    await Booking.create({
      customer: customer._id,
      service: firstService._id,
      vendor: firstService.vendor,
      scheduledDate: new Date(Date.now() + 86400000),
      scheduledTime: '10:00 AM',
      address: '221B Baker Street Residency, Indiranagar, Bengaluru',
      status: 'Pending',
      notes: 'Seed booking for demo dashboard.',
    });
  }

  console.log('\n✅ Seed complete.\n--- Test credentials ---');
  console.log('Customer  → customer@servicehub.demo / Password123!');
  console.log('Vendor    → vendor.clean@servicehub.demo / Password123!');
  console.log('Vendor 2  → vendor.tech@servicehub.demo / Password123!');
  console.log('Vendor 3  → vendor.multi@servicehub.demo / Password123!');
  console.log('\n⚠ OTP email is skipped for seeded customers — account is pre-verified.\n');

  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
