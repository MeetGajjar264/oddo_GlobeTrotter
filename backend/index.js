import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './src/config/swagger.js';

import authRoutes from './src/routes/auth.js';
import userRoutes from './src/routes/user.js';
import tripRoutes from './src/routes/trip.js';
import cityRoutes from './src/routes/city.js';
import activityRoutes from './src/routes/activity.js';
import stopRoutes from './src/routes/stop.js';
import segmentRoutes from './src/routes/segment.js';
import itineraryActivityRoutes from './src/routes/itineraryActivity.js';
import expenseRoutes from './src/routes/expense.js';
import publicRoutes from './src/routes/public.js';
import communityRoutes from './src/routes/community.js';
import authMiddleware from './src/middleware/authMiddleware.js';
import errorHandler from './src/middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Swagger docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/trips', authMiddleware, tripRoutes);
app.use('/api/stops', authMiddleware, stopRoutes);
app.use('/api/segments', authMiddleware, segmentRoutes);
app.use('/api/itinerary-activities', authMiddleware, itineraryActivityRoutes);
app.use('/api/expenses', authMiddleware, expenseRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/community', communityRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
});
