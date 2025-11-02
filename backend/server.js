// Load env vars BEFORE importing DB config
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const seedAdmin = require('./seeders/admin-seeder');

// Route files
const authRoutes = require('./routes/auth');
const movieRoutes = require('./routes/movies');
const ticketRoutes = require('./routes/tickets');
const paymentRoutes = require('./routes/payments');
const showtimeRoutes = require('./routes/showtimes');
const adminRoutes = require('./routes/admin');
const bookingAliasRoutes = require('./routes/bookings');
const orderAliasRoutes = require('./routes/orders');

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/showtimes', showtimeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/bookings', bookingAliasRoutes);
app.use('/api/orders', orderAliasRoutes);

// Default route
app.get('/', (req, res) => {
  res.send('Movie Booking API is running');
});

const PORT = process.env.PORT || 5000;

let server;

connectDB()
  .then(async () => {
    // Run admin seeder automatically on server start (idempotent)
    try {
      await seedAdmin();
    } catch (e) {
      console.warn('Admin seeder warning:', e.message);
    }

    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize server:', err.message);
    process.exit(1);
  });

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});