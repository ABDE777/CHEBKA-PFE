import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import keycloak from '../config/keycloak';

const baseQuery = fetchBaseQuery({
  baseUrl: '/api/v1', // This maps natively to backend via Vite proxy
  prepareHeaders: async (headers) => {
    // Dynamically inject Keycloak Bearer Token if logged in
    if (keycloak && keycloak.token) {
      headers.set('Authorization', `Bearer ${keycloak.token}`);
    }
    return headers;
  },
});

// A custom base query wrapper to automatically refresh tokens before requests
const baseQueryWithReauth = async (args, api, extraOptions) => {
  if (keycloak && keycloak.token) {
    try {
      // Refresh token if it's going to expire in less than 5 seconds
      await keycloak.updateToken(5);
    } catch (error) {
      console.warn("Token refresh failed, forcing re-login", error);
      keycloak.login();
    }
  }
  return baseQuery(args, api, extraOptions);
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'User',
    'Project',
    'Job',
    'Event',
    'Profile',
    'Like',
    'AdminUser',
    'AdminStats',
    'Education',
    'Experience',
    'Certificates',
    'Languages',
    'SoftSkills',
    'Activity',
    'Applications',
    'ProjectRequests',
    'EventRegistrations',
    'CVData',
    'ExternalProjects',
    'Document',
    'MyRegistrations',
    'EventRequests',
    'JobRecommendation',
    'CandidateRecommendation',
  ], // For Cache invalidation
  endpoints: () => ({}), // Endpoints will be injected from specific modules (e.g., jobSlice.js)
});
