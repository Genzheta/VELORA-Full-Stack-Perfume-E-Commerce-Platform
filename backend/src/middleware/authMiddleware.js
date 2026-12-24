const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/env');
const { AppError } = require('../utils/apiResponse');

function extractTokenFromRequest(req) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  if (req.cookies && req.cookies.velora_token) {
    return req.cookies.velora_token;
  }

  return null;
}

/**
 * Shared authentication middleware (owned by M01).
 * Verifies JWT signature, user existence, active status, and server-side sessionVersion.
 */
async function requireAuth(req, _res, next) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return next(
        new AppError('Authentication required.', {
          statusCode: 401,
          code: 'UNAUTHORIZED',
        })
      );
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      return next(
        new AppError('Invalid or expired authentication token.', {
          statusCode: 401,
          code: 'INVALID_TOKEN',
        })
      );
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return next(
        new AppError('Account not found.', {
          statusCode: 401,
          code: 'UNAUTHORIZED',
        })
      );
    }

    if (!user.isActive) {
      return next(
        new AppError('Your account has been deactivated.', {
          statusCode: 403,
          code: 'ACCOUNT_DEACTIVATED',
        })
      );
    }

    if (typeof payload.sv !== 'number' || payload.sv !== user.sessionVersion) {
      return next(
        new AppError('Session has expired. Please sign in again.', {
          statusCode: 401,
          code: 'SESSION_REVOKED',
        })
      );
    }

    req.user = user;
    req.auth = { userId: user.id, role: user.role, sessionVersion: user.sessionVersion };
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Role authorization middleware (owned by M01).
 */
function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError('Authentication required.', {
          statusCode: 401,
          code: 'UNAUTHORIZED',
        })
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', {
          statusCode: 403,
          code: 'FORBIDDEN',
        })
      );
    }

    return next();
  };
}

const requireAdmin = requireRole('admin');

module.exports = {
  extractTokenFromRequest,
  requireAuth,
  requireRole,
  requireAdmin,
};
