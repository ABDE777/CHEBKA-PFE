import React, { useState, useEffect } from 'react';
import { initKeycloak } from '../config/keycloak';

const KeycloakProvider = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initKeycloak(() => {
      setIsInitialized(true);
    });
  }, []);

  if (!isInitialized) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-950 text-white flex-col">
        {/* Sleek Loading Animation */}
        <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-semibold tracking-wide animate-pulse text-blue-400">Authenticating Ecosystem...</h2>
      </div>
    );
  }

  return <>{children}</>;
};

export default KeycloakProvider;
