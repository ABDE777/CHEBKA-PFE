import jwt from 'jsonwebtoken';
import { getKey } from '../config/keycloak.js';
import { ApiError } from '../utils/ApiError.js';
import httpStatus from 'http-status';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as userService from '../modules/users/user.service.js';
import pino from 'pino';

const logger = pino({
  transport: {
    target: 'pino-pretty'
  }
});

/**
 * Middleware to authenticate requests using Keycloak Bearer tokens.
 * This also synchronizes the user with the local database if it's their first login.
 */
export const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Token manquant ou format invalide");
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = await new Promise((resolve, reject) => {
      jwt.verify(token, getKey, {
        issuer: `${process.env.KEYCLOAK_SERVER_URL}/realms/${process.env.KEYCLOAK_REALM}`,
        algorithms: ['RS256']
      }, (err, decoded) => {
        if (err) reject(new ApiError(httpStatus.UNAUTHORIZED, "Token invalide ou expiré"));
        else resolve(decoded);
      });
    });

    // Synchronize with internal DB and attach internal UUID
    const dbUser = await userService.syncUserWithDb({
      keycloakId: decoded.sub,
      email: decoded.email,
      username: decoded.preferred_username || decoded.given_name || 'user',
      given_name: decoded.given_name,
      family_name: decoded.family_name
    });

    // Attach decoded user info along with internal db ID
    req.user = {
      ...decoded,
      id: dbUser.id,
      roles: decoded.realm_access?.roles || [],
      global_role: dbUser.global_role,
      subscription_tier: dbUser.subscription_tier,
      username: dbUser.username,
    };

    next();
  } catch (error) {
    logger.error('Authentication Error:', error);
    next(error);
  }
});
