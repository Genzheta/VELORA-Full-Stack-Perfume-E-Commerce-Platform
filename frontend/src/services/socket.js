import { io } from 'socket.io-client';
import { getStoredToken } from './apiClient.js';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socketInstance = null;

/**
 * Shared Socket.io client maintained by M01.
 * Feature modules subscribe to agreed events (stock:updated, order:updated,
 * payment:updated, review:updated) and reload authoritative state via REST on reconnect.
 */
export function getSocket() {
  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      autoConnect: false,
      withCredentials: true,
      auth: (cb) => {
        cb({ token: getStoredToken() });
      },
    });
  }
  return socketInstance;
}

export function connectSocket() {
  const socket = getSocket();
  if (!socket.connected) {
    socket.connect();
  }
  return socket;
}

export function disconnectSocket() {
  if (socketInstance && socketInstance.connected) {
    socketInstance.disconnect();
  }
}
