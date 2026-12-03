import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sequelize, { connectDB } from './config/db.js';
import shippingRoutes from './routes/shippingRoutes.js';
import { seedDefaultRates } from './models/ShippingRate.js';
import './models/OdaPincode.js';
import './models/ShippingCalculationLog.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// Support single or comma-separated URLs in FRONTEND_URL
const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (health checks, curl, Postman) with no Origin header
      if (!origin) {
        return callback(null, true);
      }
      // If FRONTEND_URL is unset in local dev, allow all; otherwise enforce allowlist
      if (allowedOrigins.length === 0 && !isProduction) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());

// Routes
app.use('/api/shipping', shippingRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'OK', service: 'AVG Mart Shipping Calculator API' });
});

// Initialize DB, sync tables, and start server
const startServer = async () => {
  await connectDB();

  // In production, set DB_SYNC_ALTER=true only when you want automatic schema alterations
  const shouldAlter =
    !isProduction || process.env.DB_SYNC_ALTER === 'true';

  await sequelize.sync({ alter: shouldAlter });
  console.log(
    `All PostgreSQL tables synced (alter: ${shouldAlter}).`
  );

  await seedDefaultRates();

  app.listen(PORT, () => {
    const baseUrl =
      process.env.BACKEND_URL || `http://localhost:${PORT}`;
    console.log(`Server running on ${baseUrl}`);
  });
};

startServer();