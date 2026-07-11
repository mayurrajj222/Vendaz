import { io, Socket } from 'socket.io-client';
import { getSocketBaseUrl } from './api';

let socketInstance: Socket | null = null;

export const initSocket = (): Socket => {
  // If the instance already exists, disconnect it first before instantiating with potential new host configuration
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }

  const url = getSocketBaseUrl();
  console.log(`[Socket] Establishing connection to: ${url}`);

  // We explicitly target websocket transport to prevent fallback polling overhead
  socketInstance = io(url, {
    transports: ['websocket'],
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 2000,
  });

  return socketInstance;
};

export const getSocket = (): Socket => {
  if (!socketInstance) {
    return initSocket();
  }
  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
    console.log('[Socket] Disconnected and socket instance cleared');
  }
};
