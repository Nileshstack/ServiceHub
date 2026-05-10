import jwt from 'jsonwebtoken';
import asyncHandler from './asyncHandler.js';
import User from '../models/User.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    const err = new Error('Not authorized, no bearer token.');
    err.status = 401;
    throw err;
  }
  let decoded;
  try {
    decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
  } catch {
    const err = new Error('Invalid or expired token.');
    err.status = 401;
    throw err;
  }
  req.userId = decoded.id;
  req.userRole = decoded.role;
  const user = await User.findById(req.userId).select('-password');
  if (!user) {
    const err = new Error('User not found.');
    err.status = 401;
    throw err;
  }
  req.user = user;
  next();
});

export const authorizeRoles = (...roles) =>
  asyncHandler(async (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      const err = new Error('Insufficient permissions for this route.');
      err.status = 403;
      throw err;
    }
    next();
});
