import { EventEmitter } from 'events';

/**
 * Global EventEmitter instance for the entire application.
 * Enables decoupling between modules (e.g., Documents and Recommendations).
 */
const appEmitter = new EventEmitter();

// Core Event Names
export const APP_EVENTS = {
  DOCUMENT_UPLOADED: 'document:uploaded',
  PROFILE_UPDATED: 'profile:updated',
  JOB_CREATED: 'job:created',
  PROJECT_CREATED: 'project:created',
  RECOMMENDATION_NEEDED: 'recommendation:refresh'
};

export default appEmitter;
