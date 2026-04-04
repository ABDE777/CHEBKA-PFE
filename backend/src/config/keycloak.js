import jwksClient from 'jwks-rsa';
import { env } from './env.js';

/**
 * JWKS Client for Keycloak token validation.
 * Retrieves the public key from the Keycloak server based on the environment variables.
 */
const client = jwksClient({
  jwksUri: `${env.KEYCLOAK_SERVER_URL}/realms/${env.KEYCLOAK_REALM}/protocol/openid-connect/certs`,
  cache: true,
  rateLimit: true,
  jwksRequestsPerMinute: 5
});

/**
 * Returns the public key for a given kid (key ID)
 */
export async function getKey(header, callback) {
  try {
    const key = await client.getSigningKey(header.kid);
    const signingKey = key.getPublicKey();
    callback(null, signingKey);
  } catch (error) {
    callback(error);
  }
}

export const KEYCLOAK_CONFIG = {
  realm: env.KEYCLOAK_REALM,
  clientId: env.KEYCLOAK_CLIENT_ID,
  serverUrl: env.KEYCLOAK_SERVER_URL
};
