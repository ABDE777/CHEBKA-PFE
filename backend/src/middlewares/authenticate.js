import jwt from 'jsonwebtoken';
import { getKey } from '../config/keycloak.js';
import { ApiError } from '../utils/ApiError.js';
import httpStatus from 'http-status';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Middleware to authenticate requests using Keycloak Bearer tokens.
 */
export const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Token manquant ou format invalide");
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, getKey, {
    algorithms: ['RS256']
  }, (err, decoded) => {
    if (err) {
      return next(new ApiError(httpStatus.UNAUTHORIZED, "Token invalide ou expiré"));
    }
    
    // Decoded token contains user info from Keycloak
    req.user = decoded;
    next();
  });
});
