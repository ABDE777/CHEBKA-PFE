import React, { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isLoggedIn, doLogin } from '../config/keycloak';

const ProtectedRoute = () => {
  const authenticated = isLoggedIn();

  useEffect(() => {
    // Automatically redirect to Keycloak if they aren't authenticated
    if (!authenticated) {
      doLogin();
    }
  }, [authenticated]);

  // If they aren't authenticated, return null or a loading indicator
  // while Keycloak handles the redirect away from the React app.
  if (!authenticated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-950 text-white flex-col">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4"></div>
          <h2 className="text-xl font-semibold animate-pulse text-purple-400">Redirecting to Secure Login...</h2>
      </div>
    );
  }

  // If authenticated, render the child routes enclosed by the Outlet
  return <Outlet />;
};

export default ProtectedRoute;
