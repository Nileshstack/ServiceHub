import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    businessName: { type: String, required: true, trim: true },
    serviceType: {
      type: String,
      required: true,
      enum: [
        'Home Cleaning',
        'AC Repair',
        'Plumbing',
        'Electrician',
        'Car Wash',
        'Beauty Services',
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.model('Vendor', vendorSchema);
