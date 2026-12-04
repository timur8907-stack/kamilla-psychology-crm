import { env } from './config/env.js';
import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';

let io: Server;
const JWT_SECRET = env.JWT_SECRET;

export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: { origin: true, credentials: true }
  });


  io.use((socket, next) => {
    let token = socket.handshake.auth?.token;
    if (!token && socket.handshake.headers.cookie) {
      const cookieHeader = socket.handshake.headers.cookie;
      const cookies = cookieHeader.split(';').reduce((acc, current) => {
        const [name, ...rest] = current.trim().split('=');
        acc[name] = rest.join('=');
        return acc;
      }, {} as Record<string, string>);
      token = cookies['adminToken'];
    }
    
    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded.role === 'admin') {
        next();
      } else {
        next(new Error('Forbidden'));
      }
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {

    
    socket.on('disconnect', () => {

    });
  });
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};
