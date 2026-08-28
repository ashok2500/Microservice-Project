require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');
const seedProductData = require('./utils/seedProducts');

const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5002;

// Middlewares
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    service: 'product-admin-service',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/admin', adminRoutes);

// Error Handler
app.use(errorHandler);

// Initialize seed data and start server
seedProductData().then(() => {
  app.listen(PORT, () => {
    console.log(`[Product & Admin Service] running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize product seed data:', err);
  app.listen(PORT, () => {
    console.log(`[Product & Admin Service] running on http://localhost:${PORT}`);
  });
});
