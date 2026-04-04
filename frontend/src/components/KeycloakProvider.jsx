import React, { useState, useEffect, createContext, useContext } from 'react';
import keycloak, { initKeycloak, hasRole, getUsername, isLoggedIn } from '../config/keycloak';

// Create context for auth state
const KeycloakAuthContext = createContext({
  isAuthenticated: false,
  username: null,
  roles: [],
  hasRole: () => false,
});

export const useKeycloakAuth = () => useContext(KeycloakAuthContext);

const KeycloakProvider = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [authState, setAuthState] = useState({
    isAuthenticated: isLoggedIn(),
    username: getUsername(),
    roles: [],
  });

  useEffect(() => {
    // Initialize Keycloak
    initKeycloak((authenticated) => {
      setIsInitialized(true);
      if (authenticated) {
        // Extract roles from token
        const tokenRoles = keycloak.tokenParsed?.realm_access?.roles || [];
        setAuthState({
          isAuthenticated: true,
          username: getUsername(),
          roles: tokenRoles,
        });
      }
    });

    // Set up Keycloak event listeners
    keycloak.onAuthSuccess = () => {
      const tokenRoles = keycloak.tokenParsed?.realm_access?.roles || [];
      setAuthState({
        isAuthenticated: true,
        username: getUsername(),
        roles: tokenRoles,
      });
    };

    keycloak.onAuthLogout = () => {
      setAuthState({
        isAuthenticated: false,
        username: null,
        roles: [],
      });
    };

    keycloak.onTokenExpired = () => {
      keycloak.updateToken(30).catch(() => {
        setAuthState({
          isAuthenticated: false,
          username: null,
          roles: [],
        });
      });
    };

    // Cleanup event listeners
    return () => {
      keycloak.onAuthSuccess = null;
      keycloak.onAuthLogout = null;
      keycloak.onTokenExpired = null;
    };
  }, []);

  const checkRole = (roles) => {
    // First check from state, then fallback to keycloak function
    const hasRoleFromState = roles.some((role) => authState.roles.includes(role));
    return hasRoleFromState || hasRole(roles);
  };

  if (!isInitialized) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-950 text-white flex-col">
        <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-semibold tracking-wide animate-pulse text-blue-400">Authenticating Ecosystem...</h2>
      </div>
    );
  }

  return (
    <KeycloakAuthContext.Provider value={{ ...authState, isInitialized, hasRole: checkRole }}>
      {children}
    </KeycloakAuthContext.Provider>
  );
};

export default KeycloakProvider;
