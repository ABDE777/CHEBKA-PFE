import { ApiError } from '../utils/ApiError.js';
import httpStatus from 'http-status';
import { ROLES } from '../constants/roles.js';

/**
 * Middleware to restrict access to Company Representatives only.
 */
export const requireCompanyRole = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(httpStatus.UNAUTHORIZED, "Non authentifié"));
  }

  // Keycloak token stores roles in realm_access.roles
  const userRoles = req.user.realm_access?.roles || [];
  const isCompany = userRoles.includes(ROLES.COMPANY_REP);
  const isAdmin = userRoles.includes(ROLES.ADMIN);

  if (!isCompany && !isAdmin) {
    return next(new ApiError(httpStatus.FORBIDDEN, "Accès réservé aux entreprises"));
  }

  next();
};
