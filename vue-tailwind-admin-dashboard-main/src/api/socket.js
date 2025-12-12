import { io } from 'socket.io-client';

// Nếu bạn có VITE_API_URL thì dùng luôn:
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const socket = io(baseURL, {
  transports: ['websocket'], // cho chắc
});
