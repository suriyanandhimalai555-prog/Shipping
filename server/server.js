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
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/shipping', shippingRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'OK', service: 'AVG Mart Shipping Calculator API' });
});

// Initialize DB, auto-create tables, and start server
const startServer = async () => {
  await connectDB();

  // alter: true creates tables automatically if they don't exist and updates schema safely
  await sequelize.sync({ alter: true });
  console.log('All PostgreSQL tables synced successfully.');

  await seedDefaultRates();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();