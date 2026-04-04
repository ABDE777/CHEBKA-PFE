import Keycloak from 'keycloak-js';

// Configuration based on backend `.env` definitions
const keycloakConfig = {
  url: 'http://localhost:8080',
  realm: 'chebka-realm',
  clientId: 'chebka-frontend', // Needs to be configured correctly in the KC Realm
};

// Singleton keycloak instance
const keycloak = new Keycloak(keycloakConfig);

let initPromise = null;

export const initKeycloak = (onAuthenticatedCallback) => {
  if (initPromise) {
    initPromise.then(onAuthenticatedCallback);
    return;
  }

  initPromise = keycloak
    .init({
      onLoad: 'check-sso', // Silently check if they're authenticated
      silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
      pkceMethod: 'S256',
    })
    .then((authenticated) => {
      onAuthenticatedCallback(authenticated);
      return authenticated;
    })
    .catch((err) => {
      console.error('Failed to initialize Keycloak', err);
    });
};

export const doLogin = keycloak.login;
export const doLogout = keycloak.logout;
export const getToken = () => keycloak.token;
export const isLoggedIn = () => !!keycloak.token;
export const updateToken = (successCallback) =>
  keycloak.updateToken(5).then(successCallback).catch(doLogin);
export const getUsername = () => keycloak.tokenParsed?.preferred_username;
export const hasRole = (roles) => roles.some((role) => keycloak.hasRealmRole(role));

export default keycloak;
