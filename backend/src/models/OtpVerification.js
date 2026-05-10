import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const otpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true }
);

otpSchema.statics.hashOtp = function (plain) {
  return bcrypt.hash(plain, 10);
};

otpSchema.methods.matchOtp = function (plain) {
  return bcrypt.compare(plain, this.otpHash);
};

export default mongoose.model('OtpVerification', otpSchema);
