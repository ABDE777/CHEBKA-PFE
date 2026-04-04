import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isLoggedIn, doLogin } from '../config/keycloak';
import { useKeycloakAuth } from './KeycloakProvider';

const ProtectedRoute = ({ allowedRoles, redirectTo = '/dashboard' }) => {
  const authenticated = isLoggedIn();
  const location = useLocation();
  const { hasRole, isAuthenticated, isInitialized } = useKeycloakAuth();

  useEffect(() => {
    if (!authenticated) {
      doLogin();
    }
  }, [authenticated]);

  if (!authenticated || !isInitialized) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-950 text-white flex-col">
        <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-semibold animate-pulse text-purple-400">Loading...</h2>
      </div>
    );
  }

  // If allowedRoles is specified, check if user has the required role
  if (allowedRoles && allowedRoles.length > 0) {
    const hasRequiredRole = hasRole(allowedRoles);
    if (!hasRequiredRole) {
      // User doesn't have required role, redirect
      return <Navigate to={redirectTo} replace state={{ from: location }} />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
