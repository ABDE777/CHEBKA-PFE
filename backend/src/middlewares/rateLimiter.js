const redisClient = require('../config/redis');

// Rules based on Subscription Tiers
const RAG_DAILY_LIMIT_FREE = 5;
const RAG_DAILY_LIMIT_PREMIUM = 1000;

/**
 * Intelligent Rate Limiter Middleware
 * Tracks API usage via Redis and applies limits depending on User Tier.
 */
const rateLimiter = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        const tier = req.user?.subscription_tier || 'free'; 
        
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized user for rate limited route.' });
        }

        const limit = tier === 'premium' ? RAG_DAILY_LIMIT_PREMIUM : RAG_DAILY_LIMIT_FREE;
        const key = `rate_limit:daily:${userId}`;
        
        const counts = await redisClient.incr(key);
        
        if (counts === 1) {
            // First hit of the day: set key to expire in 24 hours (86400 seconds)
            await redisClient.expire(key, 86400); 
        }

        if (counts > limit) {
            return res.status(429).json({ 
                error: 'Rate Limit Exceeded',
                message: `You have reached your limit of ${limit} actions per day. Please upgrade to Premium.`
            });
        }

        // Add rate-limit info to headers
        res.setHeader('X-RateLimit-Limit', limit);
        res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - counts));

        next();
    } catch (error) {
        console.error('Rate limiter skipped due to Redis error:', error);
        next(); // Fail open: if Redis is down, we don't block everything
    }
};

module.exports = rateLimiter;
