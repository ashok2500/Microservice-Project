require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');
const seedUserData = require('./utils/seedData');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const addressRoutes = require('./routes/addressRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    service: 'user-order-service',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Error Handler
app.use(errorHandler);

// Initialize seed data and start server
seedUserData().then(() => {
  app.listen(PORT, () => {
    console.log(`[User & Order Service] running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize seed data:', err);
  app.listen(PORT, () => {
    console.log(`[User & Order Service] running on http://localhost:${PORT}`);
  });
});
