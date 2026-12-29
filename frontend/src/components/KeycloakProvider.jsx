import React, { createContext, useContext } from 'react';
const KeycloakAuthContext = createContext({
  isAuthenticated: true, username: 'abdelmounim', roles: ['student', 'user', 'company_rep'], hasRole: () => true, isInitialized: true,
});
export const useKeycloakAuth = () => useContext(KeycloakAuthContext);
const KeycloakProvider = ({ children }) => (
  <KeycloakAuthContext.Provider value={{
    isAuthenticated: true, isInitialized: true, username: 'abdelmounim',
    roles: ['student', 'user', 'company_rep'],
    hasRole: (roles) => !roles?.length || roles.some((r) => r !== 'admin'),
  }}>{children}</KeycloakAuthContext.Provider>
);
export default KeycloakProvider;
