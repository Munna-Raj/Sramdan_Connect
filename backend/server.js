import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import mongoose from 'mongoose';
import connectDB from './src/config/db.js';
import { configureCloudinary } from './src/config/cloudinary.js';
import { ensureDefaultAdmin } from './src/services/defaultAdminService.js';
import { errorHandler, AppError } from './src/utils/errorHandler.js';

import authRoutes from './src/routes/authRoutes.js';
import userRoutes from './src/routes/userRoutes.js';
import campaignRoutes from './src/routes/campaignRoutes.js';
import participationRoutes from './src/routes/participationRoutes.js';
import donationRoutes from './src/routes/donationRoutes.js';
import notificationRoutes from './src/routes/notificationRoutes.js';
import certificateRoutes from './src/routes/certificateRoutes.js';
import categoryRoutes from './src/routes/categoryRoutes.js';
import statsRoutes from './src/routes/statsRoutes.js';

dotenv.config();

connectDB();
configureCloudinary();

mongoose.connection.once('open', () => {
  ensureDefaultAdmin().catch((error) => {
    console.error(`Default admin setup failed: ${error.message}`);
  });
});

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts, please try again later' },
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize());
app.use(xss());

// Check MongoDB connection status
app.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(new AppError('Database connection error. Please check your MongoDB Atlas IP whitelist.', 503));
  }
  next();
});

// Optional auth for public campaign listing
import jwt from 'jsonwebtoken';
import User from './src/models/User.js';

app.use(async (req, res, next) => {
  if (req.headers.authorization?.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch {
      // Continue without user
    }
  }
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/participation', participationRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api', statsRoutes);

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Sramdan Connect API is running',
    dbConnected: mongoose.connection.readyState === 1
  });
});

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

export default app;
