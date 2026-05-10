import bcrypt from 'bcryptjs';
import asyncHandler from '../middleware/asyncHandler.js';
import User from '../models/User.js';
import Vendor from '../models/Vendor.js';
import OtpVerification from '../models/OtpVerification.js';
import { sendTransactionalEmail } from '../utils/sendMail.js';
import { signJwt } from '../utils/token.js';

const otpDigits = () => Math.floor(100000 + Math.random() * 900000).toString();

const sendOtpEmail = async ({ email, name, otp }) => {
  const subject = `ServiceHub — Verify your email`;
  const text = `Hello ${name}, your verification code is ${otp}. It expires in ${process.env.OTP_EXPIRE_MINUTES || 10} minutes.`;
  await sendTransactionalEmail({
    to: email,
    subject,
    text,
    html: `
      <p>Hello ${name},</p>
      <p>Your verification code is <strong style="letter-spacing:2px">${otp}</strong>.</p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    `,
  });
};

export const registerCustomer = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !phone || !password) {
    res.status(400);
    throw new Error('Name, email, phone, and password are required.');
  }
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(409);
    throw new Error('An account already exists with this email.');
  }
  const hash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    phone,
    password: hash,
    role: 'customer',
    isEmailVerified: false,
  });

  const otpPlain = otpDigits();
  await OtpVerification.deleteMany({ email: user.email.toLowerCase() });
  const otpDoc = await OtpVerification.create({
    email: user.email.toLowerCase(),
    otpHash: await OtpVerification.hashOtp(otpPlain),
    expiresAt: new Date(
      Date.now() + Number(process.env.OTP_EXPIRE_MINUTES || 10) * 60 * 1000
    ),
  });

  try {
    await sendOtpEmail({ email: user.email, name: user.name, otp: otpPlain });
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[OTP dev] ${user.email}: ${otpPlain} (otpId ${otpDoc._id})`);
    }
  } catch (e) {
    await User.deleteOne({ _id: user._id });
    await OtpVerification.deleteMany({ email: user.email.toLowerCase() });
    console.error('[Auth] OTP send failed:', e);
    throw new Error(
      'Unable to deliver verification email. Check SMTP credentials and try again.'
    );
  }

  res.status(201).json({
    message: 'Account created. Check your inbox for an OTP.',
    requiresVerification: true,
    email: user.email,
  });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    res.status(400);
    throw new Error('Email and OTP are required.');
  }
  const user = await User.findOne({
    email: email.toLowerCase(),
    role: 'customer',
  });
  if (!user) {
    res.status(404);
    throw new Error('Customer account not found for this email.');
  }
  if (user.isEmailVerified) {
    return res.json({ message: 'Email already verified.' });
  }

  const record = await OtpVerification.findOne({ email: email.toLowerCase() }).sort({
    createdAt: -1,
  });
  if (!record || record.expiresAt < new Date()) {
    res.status(400);
    throw new Error('OTP expired or invalid. Request a new code.');
  }
  const match = await record.matchOtp(otp);
  if (!match) {
    res.status(400);
    throw new Error('Invalid OTP.');
  }
  user.isEmailVerified = true;
  await user.save();
  await OtpVerification.deleteMany({ email: email.toLowerCase() });
  const token = signJwt({ id: user._id.toString(), role: user.role });
  res.json({
    message: 'Email verified successfully.',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
});

export const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.status(400);
    throw new Error('Email is required.');
  }
  const user = await User.findOne({
    email: email.toLowerCase(),
    role: 'customer',
  });
  if (!user) {
    res.status(404);
    throw new Error('Customer account not found.');
  }
  if (user.isEmailVerified) {
    return res.json({ message: 'Email is already verified.' });
  }

  const otpPlain = otpDigits();
  await OtpVerification.deleteMany({ email: user.email.toLowerCase() });
  await OtpVerification.create({
    email: user.email.toLowerCase(),
    otpHash: await OtpVerification.hashOtp(otpPlain),
    expiresAt: new Date(
      Date.now() + Number(process.env.OTP_EXPIRE_MINUTES || 10) * 60 * 1000
    ),
  });
  await sendOtpEmail({ email: user.email, name: user.name, otp: otpPlain });
  if (process.env.NODE_ENV !== 'production') {
    console.info(`[OTP dev resent] ${user.email}: ${otpPlain}`);
  }
  res.json({ message: 'A new OTP has been sent.' });
});

export const registerVendor = asyncHandler(async (req, res) => {
  const { businessName, vendorName, email, phone, serviceType, password } = req.body;
  if (
    !businessName ||
    !vendorName ||
    !email ||
    !phone ||
    !serviceType ||
    !password
  ) {
    res.status(400);
    throw new Error('All vendor fields are required.');
  }

  const allowed = Vendor.schema.path('serviceType').enumValues;
  if (!allowed.includes(serviceType)) {
    res.status(400);
    throw new Error(`serviceType must be one of: ${allowed.join(', ')}`);
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(409);
    throw new Error('An account already exists with this email.');
  }

  const hash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: vendorName,
    email,
    phone,
    password: hash,
    role: 'vendor',
    isEmailVerified: true,
  });

  const vendor = await Vendor.create({
    user: user._id,
    businessName,
    serviceType,
  });

  const token = signJwt({ id: user._id.toString(), role: user.role });
  res.status(201).json({
    message: 'Vendor registered successfully.',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    vendor: {
      id: vendor._id,
      businessName: vendor.businessName,
      serviceType: vendor.serviceType,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required.');
  }
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    res.status(401);
    throw new Error('Invalid credentials.');
  }
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    res.status(401);
    throw new Error('Invalid credentials.');
  }
  if (user.role === 'customer' && !user.isEmailVerified) {
    res.status(403);
    throw new Error('Please verify your email with the OTP we sent before logging in.');
  }
  const token = signJwt({ id: user._id.toString(), role: user.role });
  let vendorProfile;
  if (user.role === 'vendor') {
    vendorProfile = await Vendor.findOne({ user: user._id }).select('businessName serviceType');
  }
  res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    ...(vendorProfile
      ? {
          vendor: {
            id: vendorProfile._id,
            businessName: vendorProfile.businessName,
            serviceType: vendorProfile.serviceType,
          },
        }
      : {}),
  });
});
