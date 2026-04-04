import fs from 'fs';

const BASE_URL = 'http://localhost:3000/api/v1';
const TOKENS = JSON.parse(fs.readFileSync('./tokens.json', 'utf8'));

const results = [];

async function testEndpoint(name, method, path, tokenType = null, body = null) {
  const url = `${BASE_URL}${path}`;
  const headers = {
    'Content-Type': 'application/json',
  };
  if (tokenType && TOKENS[tokenType]) {
    headers['Authorization'] = `Bearer ${TOKENS[tokenType]}`;
  }

  console.log(`Testing [${method}] ${path} (${tokenType || 'Public'})...`);

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null,
    });

    const status = response.status;
    let data = null;
    try {
      data = await response.json();
    } catch (e) {
      data = { message: 'No JSON response' };
    }

    results.push({
      name,
      method,
      path,
      tokenType,
      status,
      data
    });

    console.log(`  -> Status: ${status}`);
  } catch (err) {
    console.error(`  -> Error: ${err.message}`);
    results.push({
      name,
      method,
      path,
      tokenType,
      status: 'FAILED',
      data: { error: err.message }
    });
  }
}

async function main() {
  console.log('--- Starting Systematic API Validation ---');

  // --- IDENTITY & AUTH ---
  await testEndpoint('Sync & Get Me (Admin)', 'GET', '/auth/me', 'admin');
  await testEndpoint('Sync & Get Me (Student)', 'GET', '/auth/me', 'student');
  await testEndpoint('Auth Error (No Token)', 'GET', '/auth/me', null);

  // --- USERS & PROFILES ---
  await testEndpoint('Get Me (Admin)', 'GET', '/users/me', 'admin');
  await testEndpoint('Get Me (Student)', 'GET', '/users/me', 'student');
  await testEndpoint('Get Profile Metadata (Student)', 'GET', '/users/profile', 'student');

  // --- PROJECTS ---
  await testEndpoint('List Projects (Public)', 'GET', '/projects', 'student');
  await testEndpoint('Create Project (Fail - Student is Free)', 'POST', '/projects', 'student', {
    title: 'Test Project',
    description: 'Should fail with 403 because student is free',
    status: 'planned'
  });

  // --- JOBS ---
  await testEndpoint('List Jobs', 'GET', '/jobs', 'student');
  
  // --- SEARCH & RECOMMENDATIONS ---
  await testEndpoint('Global Search', 'GET', '/search?q=React', 'student');
  await testEndpoint('Talent Search (Admin)', 'GET', '/search/talent?q=JavaScript', 'admin');
  await testEndpoint('Job Recommendations', 'GET', '/recommendations/jobs', 'student');


  // --- ACADEMIC ---
  await testEndpoint('List Universities', 'GET', '/academic/universities', 'student');

  // --- ERROR CASES ---
  await testEndpoint('Not Found Error', 'GET', '/non-existent-route', 'student');

  // --- INTERACTIONS & FEED ---
  await testEndpoint('Get Global Feed', 'GET', '/feed', 'student');
  await testEndpoint('Toggle Project Like (Dummy ID)', 'POST', '/interactions/projects/00000000-0000-0000-0000-000000000000/like', 'student');

  // --- COMM & NOTIFICATIONS ---
  await testEndpoint('Get Chatrooms', 'GET', '/chat', 'student');
  await testEndpoint('Get Notifications', 'GET', '/notifications', 'student');

  // --- EVENTS ---
  await testEndpoint('List Events', 'GET', '/events', 'student');

  // --- DOCUMENTS ---
  await testEndpoint('Get My Documents', 'GET', '/documents/me', 'student');

  // --- ADMIN ---
  await testEndpoint('Get Dashboard Stats (Admin)', 'GET', '/admin/stats', 'admin');
  await testEndpoint('List Reports (Admin)', 'GET', '/admin/reports', 'admin');
  await testEndpoint('Get Dashboard Stats (Student - Should Fail)', 'GET', '/admin/stats', 'student');

  // Finalize
  fs.writeFileSync('./api_results.json', JSON.stringify(results, null, 2));
  console.log('--- API Validation Completed. Results saved to api_results.json ---');
}

main();
