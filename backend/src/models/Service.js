import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    category: {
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

export default mongoose.model('Service', serviceSchema);
