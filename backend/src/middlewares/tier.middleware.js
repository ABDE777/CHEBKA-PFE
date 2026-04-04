import httpStatus from 'http-status';
import prisma from '../database/prisma.js';

/**
 * Middleware to ensure the user has a specific subscription tier
 * @param {string} requiredTier - 'free', 'premium', or 'enterprise'
 */
export const requireTier = (requiredTier) => {
  return async (req, res, next) => {
    try {
      // req.user is populated by authMiddleware
      const user = await prisma.users.findUnique({
        where: { keycloak_id: req.user.sub },
        select: { subscription_tier: true }
      });

      if (!user) {
        return res.status(httpStatus.UNAUTHORIZED).json({ message: 'User not found in database' });
      }

      // Tier hierarchy: enterprise > premium > free
      const tiers = ['free', 'premium', 'enterprise'];
      const userTierWeight = tiers.indexOf(user.subscription_tier);
      const requiredTierWeight = tiers.indexOf(requiredTier);

      if (userTierWeight < requiredTierWeight) {
        return res.status(httpStatus.FORBIDDEN).json({
          message: `This feature requires a ${requiredTier} subscription. Current tier: ${user.subscription_tier}`,
          required_tier: requiredTier
        });
      }

      next();
    } catch (error) {
      console.error('Tier Middleware error:', error);
      res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ 
        message: 'Error checking subscription tier',
        error: error.message,
        user: req.user ? { sub: req.user.sub, id: req.user.id } : 'No user in request'
      });
    }
  };
};
