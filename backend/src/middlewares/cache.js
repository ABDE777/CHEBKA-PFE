/**
 * Redis Caching Middleware
 * Provides caching layer for frequently accessed data
 */

import redis from '../config/redis.js';

/**
 * Cache middleware factory
 * @param {number} ttl - Time to live in seconds
 * @param {object} options - Cache options
 * @returns {Function} Express middleware
 */
export const cache = (ttl = 300, options = {}) => {
    const {
        keyPrefix = 'cache',
        excludeQueryParams = [],
        condition = () => true,
    } = options;

    return async (req, res, next) => {
        // Skip caching if condition not met
        if (!condition(req)) {
            return next();
        }

        // Skip for authenticated requests with sensitive data
        if (options.skipAuth && req.user) {
            return next();
        }

        try {
            // Generate cache key
            const key = generateCacheKey(req, keyPrefix, excludeQueryParams);

            // Try to get cached response
            const cachedResponse = await redis.get(key);

            if (cachedResponse) {
                const { body, statusCode, headers } = JSON.parse(cachedResponse);

                // Set cached headers
                if (headers) {
                    Object.entries(headers).forEach(([key, value]) => {
                        if (key !== 'content-length') {
                            res.setHeader(key, value);
                        }
                    });
                }

                res.setHeader('X-Cache', 'HIT');
                return res.status(statusCode || 200).json(body);
            }

            // Cache miss - intercept response
            const originalJson = res.json.bind(res);
            const originalSend = res.send.bind(res);

            res.json = (body) => {
                // Only cache successful responses
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    const cacheData = {
                        body,
                        statusCode: res.statusCode,
                        headers: res.getHeaders(),
                    };

                    // Store in cache
                    redis.setex(key, ttl, JSON.stringify(cacheData)).catch(err => {
                        console.error('Redis cache set error:', err);
                    });
                }

                res.setHeader('X-Cache', 'MISS');
                return originalJson(body);
            };

            next();
        } catch (error) {
            console.error('Cache middleware error:', error);
            // Continue without caching on error
            next();
        }
    };
};

/**
 * Generate unique cache key from request
 */
const generateCacheKey = (req, prefix, excludeParams = []) => {
    const { path, query, user } = req;

    // Filter out excluded query parameters
    const filteredQuery = { ...query };
    excludeParams.forEach(param => delete filteredQuery[param]);

    // Include user ID in key for user-specific caches
    const userId = user?.id || 'anonymous';

    // Create key components
    const keyComponents = [
        prefix,
        userId,
        path,
        Object.keys(filteredQuery).length > 0
            ? JSON.stringify(filteredQuery)
            : '',
    ].filter(Boolean);

    return keyComponents.join(':');
};

/**
 * Invalidate cache by pattern
 * @param {string} pattern - Redis key pattern
 */
export const invalidateCache = async (pattern) => {
    try {
        const keys = await redis.keys(pattern);
        if (keys.length > 0) {
            await redis.del(...keys);
            console.log(`Cache invalidated: ${keys.length} keys deleted for pattern: ${pattern}`);
        }
    } catch (error) {
        console.error('Cache invalidation error:', error);
    }
};

/**
 * Invalidate cache for specific user
 */
export const invalidateUserCache = async (userId) => {
    await invalidateCache(`cache:${userId}:*`);
};

/**
 * Invalidate cache for specific resource
 */
export const invalidateResourceCache = async (resourceType, resourceId = null) => {
    const pattern = resourceId
        ? `cache:*:/v1/${resourceType}/${resourceId}*`
        : `cache:*:/v1/${resourceType}*`;

    await invalidateCache(pattern);
};

/**
 * Cache warming - pre-populate cache with frequently accessed data
 */
export const warmCache = async () => {
    console.log('Warming up cache...');

    try {
        // This function should be called on server start
        // Pre-populate cache with common data like:
        // - Popular job listings
        // - Featured projects
        // - Common skill lists
        // - Platform statistics

        console.log('Cache warming complete');
    } catch (error) {
        console.error('Cache warming error:', error);
    }
};

/**
 * Get cache statistics
 */
export const getCacheStats = async () => {
    try {
        const info = await redis.info();
        const keys = await redis.keys('cache:*');

        return {
            connected: true,
            totalKeys: keys.length,
            memoryUsage: info.match(/used_memory_human:(\d+\S+)/)?.[1] || 'N/A',
        };
    } catch (error) {
        return {
            connected: false,
            error: error.message,
        };
    }
};

/**
 * Clear all application cache
 */
export const clearAllCache = async () => {
    try {
        const keys = await redis.keys('cache:*');
        if (keys.length > 0) {
            await redis.del(...keys);
            console.log(`All cache cleared: ${keys.length} keys deleted`);
        }
    } catch (error) {
        console.error('Clear cache error:', error);
    }
};

/**
 * Decorator for caching service layer results
 * @param {string} key - Cache key
 * @param {number} ttl - Time to live in seconds
 */
export const cacheServiceResult = async (key, ttl, fn) => {
    try {
        // Try cache first
        const cached = await redis.get(key);
        if (cached) {
            return JSON.parse(cached);
        }

        // Execute function
        const result = await fn();

        // Cache result
        if (result) {
            await redis.setex(key, ttl, JSON.stringify(result));
        }

        return result;
    } catch (error) {
        console.error('Cache service result error:', error);
        // Execute function even if caching fails
        return fn();
    }
};

/**
 * Common cache TTLs
 */
export const CACHE_TTL = {
    SHORT: 60,        // 1 minute
    MEDIUM: 300,      // 5 minutes
    LONG: 900,        // 15 minutes
    VERY_LONG: 3600,  // 1 hour
    DAY: 86400,       // 24 hours
};

/**
 * Common cache key patterns
 */
export const CACHE_KEYS = {
    USER_PROFILE: (userId) => `cache:${userId}:profile`,
    USER_SKILLS: (userId) => `cache:${userId}:skills`,
    JOB_LISTINGS: (page) => `cache:anonymous:/v1/jobs?page=${page}`,
    PROJECT_LISTINGS: (page) => `cache:anonymous:/v1/projects?page=${page}`,
    RECOMMENDATIONS: (userId) => `cache:${userId}:recommendations`,
    SEARCH_RESULTS: (query) => `cache:anonymous:search:${query}`,
    SKILL_LIST: 'cache:skills:all',
    PLATFORM_STATS: 'cache:platform:stats',
};
