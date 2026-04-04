import jwt from 'jsonwebtoken';
import { getKey } from '../config/keycloak.js';
import { ApiError } from '../utils/ApiError.js';
import httpStatus from 'http-status';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as authService from '../modules/auth/auth.service.js';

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

  jwt.verify(token, getKey, {
    algorithms: ['RS256']
  }, async (err, decoded) => {
    if (err) {
      return next(new ApiError(httpStatus.UNAUTHORIZED, "Token invalide ou expiré"));
    }
    
    try {
      // Synchronize with local DB and get the local user object
      const localUser = await authService.syncUserWithKeycloak(decoded);
      
      // Decoded token contains user info from Keycloak, plus we add the local DB ID
      req.user = {
        ...decoded,
        id: localUser.id // This is the UUID from PostgreSQL
      };
      
      next();
    } catch (syncError) {
      console.error('Error syncing user with Keycloak:', syncError);
      return next(new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Erreur de synchronisation du profil utilisateur"));
    }
  });
});
