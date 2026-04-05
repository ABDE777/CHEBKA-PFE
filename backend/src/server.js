
import { createServer } from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import prisma from './database/prisma.js';
import pino from 'pino';
import 'dotenv/config';
import { socketAuthMiddleware } from './middlewares/socket.middleware.js';
import { registerChatHandlers } from './modules/chat/socket.handlers.js';
import { setIo } from './modules/notifications/notification.service.js';

const logger = pino({ transport: { target: 'pino-pretty' } });

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await prisma.$connect();
    logger.info('Successfully connected to the database');

    // Create HTTP server and wrap with Socket.io
    const httpServer = createServer(app);
    const io = new Server(httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:4200',
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    // Inject io into notification service for real-time push
    setIo(io);

    // Socket.io - Auth middleware
    io.use(socketAuthMiddleware);

    // Socket.io - Connection handler
    io.on('connection', (socket) => {
      logger.info(`[Socket] Client connected: ${socket.id}`);
      registerChatHandlers(io, socket);
    });

    httpServer.listen(PORT, () => {
      logger.info(`Server running on port ${PORT} (HTTP + WebSocket)`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
 
