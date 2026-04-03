import app from './app.js';
import prisma from './database/prisma.js';
import pino from 'pino';
import 'dotenv/config';

const logger = pino({
  transport: {
    target: 'pino-pretty'
  }
});

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Check DB connection
    await prisma.$connect();
    logger.info('Successfully connected to the database');

    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
