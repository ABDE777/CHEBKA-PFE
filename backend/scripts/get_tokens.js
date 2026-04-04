import 'dotenv/config';

const KEYCLOAK_URL = process.env.KEYCLOAK_SERVER_URL || 'http://localhost:8080';
const REALM = process.env.KEYCLOAK_REALM || 'chebka-realm';
const CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID || 'chebka-backend';
const CLIENT_SECRET = process.env.KEYCLOAK_CLIENT_SECRET || 'chebka-secret-key-123';

async function getToken(username, password) {
  const url = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`;
  const params = new URLSearchParams({
    username,
    password,
    grant_type: 'password',
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET
  });

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Failed to get token for ${username}:`, errorText);
      return null;
    }

    const data = await response.json();
    return data.access_token;
  } catch (err) {
    console.error(`Error fetching token for ${username}:`, err.message);
    return null;
  }
}

async function main() {
  console.log('--- Fetching Keycloak Tokens ---');
  
  const tokens = {
    admin: await getToken('admin_test', 'password123'),
    recruiter: await getToken('recruiter_test', 'password123'),
    student: await getToken('student_test', 'password123')
  };

  if (tokens.admin && tokens.recruiter && tokens.student) {
    console.log('Successfully acquired all tokens.');
    // In a real scenario, we'd save this to a temp file for the next script
    process.stdout.write(JSON.stringify(tokens, null, 2));
  } else {
    console.error('Failed to acquire one or more tokens. Check Keycloak server.');
    process.exit(1);
  }
}

main();
