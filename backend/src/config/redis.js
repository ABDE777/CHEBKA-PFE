const { Redis } = require('ioredis');

// Connects to "redis" host if running inside Docker Compose, otherwise falls back to localhost for local testing
const redisClient = new Redis({
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: process.env.REDIS_PORT || 6379,
});

redisClient.on('connect', () => {
    console.log('✅ Connected to Redis cache.');
});

redisClient.on('error', (err) => {
    console.error('❌ Redis Connection Error:', err);
});

module.exports = redisClient;
