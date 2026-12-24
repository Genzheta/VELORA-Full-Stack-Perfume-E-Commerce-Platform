const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { env } = require('./config/env');
const { sendSuccess } = require('./utils/apiResponse');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./features/auth/auth.routes');
const userRoutes = require('./features/auth/user.routes');

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Shared API v1 health check (usable by Docker & CI smoke tests)
  app.get('/api/v1/health', (_req, res) => {
    return sendSuccess(res, {
      status: 'ok',
      service: 'velora-backend',
      timestamp: new Date().toISOString(),
    });
  });

  // M01 – Authentication & User Management
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', userRoutes);

  // Future feature routers (M02–M06) mount here on integration:
  // app.use('/api/v1/products', productRoutes);
  // app.use('/api/v1/cart', cartRoutes);
  // app.use('/api/v1/orders', orderRoutes);
  // app.use('/api/v1/payments', paymentRoutes);
  // app.use('/api/v1/reviews', reviewRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
