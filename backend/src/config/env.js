const dotenv = require('dotenv');

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

function getJwtSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (nodeEnv === 'test') {
    return 'velora-test-only-jwt-secret-key-32chars';
  }
  if (nodeEnv === 'development') {
    return 'velora-dev-only-jwt-secret-change-in-env';
  }
  throw new Error('JWT_SECRET environment variable is required in production.');
}

const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongodbUri:
    nodeEnv === 'test'
      ? process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/velora_test'
      : process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/velora',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  jwtSecret: getJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptRounds: nodeEnv === 'test' ? 4 : 10,
};

module.exports = { env };
