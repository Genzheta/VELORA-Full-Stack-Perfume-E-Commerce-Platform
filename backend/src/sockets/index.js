const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/env');

let ioInstance = null;

function parseCookies(cookieHeader = '') {
  return cookieHeader.split(';').reduce((acc, part) => {
    const [key, ...rest] = part.trim().split('=');
    if (key) {
      acc[key] = decodeURIComponent(rest.join('='));
    }
    return acc;
  }, {});
}

/**
 * Shared Socket.io server configuration (owned by M01).
 * Authenticates socket connections using the same JWT + sessionVersion rules
 * and joins user:<id> and admin rooms for scoped real-time notifications.
 */
function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.frontendUrl,
      credentials: true,
    },
  });

  ioInstance.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie);
      const token = socket.handshake.auth?.token || cookies.velora_token;

      if (!token) {
        socket.user = null;
        return next();
      }

      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.sub);

      if (!user || !user.isActive || payload.sv !== user.sessionVersion) {
        return next(new Error('Unauthorized socket session.'));
      }

      socket.user = user.toSafeJSON();
      return next();
    } catch {
      return next(new Error('Invalid socket authentication token.'));
    }
  });

  ioInstance.on('connection', (socket) => {
    if (socket.user) {
      socket.join(`user:${socket.user.id}`);
      if (socket.user.role === 'admin') {
        socket.join('admin');
      }
    }
  });

  return ioInstance;
}

function getIO() {
  return ioInstance;
}

module.exports = {
  initSocket,
  getIO,
};
