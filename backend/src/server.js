import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDb from './config/db.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import profileRoutes from './routes/profileRoutes.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 5000);
const origin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin,
    credentials: true,
  })
);
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/profile', profileRoutes);

app.use(notFound);
app.use(errorHandler);

await connectDb();
app.listen(port, () => {
  console.log(`ServiceHub API running on http://localhost:${port}`);
});
