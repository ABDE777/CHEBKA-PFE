import 'dotenv/config';

const KEYCLOAK_URL = process.env.KEYCLOAK_SERVER_URL || 'http://localhost:8080';
const REALM = process.env.KEYCLOAK_REALM || 'chebka-realm';
const CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID || 'chebka-backend';
const CLIENT_SECRET = process.env.KEYCLOAK_CLIENT_SECRET || 'chebka-secret-key-123';

async function getToken(username) {
  const url = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`;
  const params = new URLSearchParams({
    username,
    password: 'password123',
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

    if (!response.ok) return null;
    const data = await response.json();
    return data.access_token;
  } catch (err) {
    return null;
  }
}

async function main() {
  const tokens = {
    admin: await getToken('admin_test'),
    recruiter: await getToken('recruiter_test'),
    student: await getToken('student_test')
  };

  if (tokens.admin && tokens.recruiter && tokens.student) {
    process.stdout.write(JSON.stringify(tokens, null, 2));
  } else {
    process.stderr.write('Failed to acquire tokens\n');
    process.exit(1);
  }
}

main();
