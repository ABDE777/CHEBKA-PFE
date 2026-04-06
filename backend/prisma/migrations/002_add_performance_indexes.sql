-- Performance Optimization Migration
-- Adds critical indexes for query performance

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_job_offers_status_created 
ON job_offers(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_projects_status_visibility 
ON projects(status, visibility);

CREATE INDEX IF NOT EXISTS idx_documents_owner_parse_status 
ON documents(owner_user_id, parse_status);

CREATE INDEX IF NOT EXISTS idx_recommendations_user_score 
ON user_job_recommendations(user_id, score DESC);

CREATE INDEX IF NOT EXISTS idx_project_recommendations_user_score 
ON user_project_recommendations(user_id, score DESC);

-- Full-text search indexes
CREATE INDEX IF NOT EXISTS idx_projects_title_description 
ON projects USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));

CREATE INDEX IF NOT EXISTS idx_job_offers_title_description 
ON job_offers USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Additional performance indexes
CREATE INDEX IF NOT EXISTS idx_users_active_last_login 
ON users(is_active, last_login_at DESC) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_notifications_user_read 
ON notifications(user_id, is_read, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_chat_messages_chatroom_created 
ON chat_messages(chatroom_id, created_at DESC) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_project_members_user_project 
ON project_members(user_id, project_id);

CREATE INDEX IF NOT EXISTS idx_job_applications_user_status 
ON job_applications(user_id, status);

CREATE INDEX IF NOT EXISTS idx_event_registrations_user_status 
ON event_registrations(user_id, status);

-- Skills matching optimization
CREATE INDEX IF NOT EXISTS idx_user_skills_skill_proficiency 
ON user_skills(skill_id, proficiency_level);

CREATE INDEX IF NOT EXISTS idx_project_required_skills_priority 
ON project_required_skills(skill_id, priority);

-- Covering indexes for common queries
CREATE INDEX IF NOT EXISTS idx_projects_list_covering 
ON projects(status, visibility, created_at DESC) 
INCLUDE (title, owner_user_id, category_id);

CREATE INDEX IF NOT EXISTS idx_jobs_list_covering 
ON job_offers(status, created_at DESC) 
INCLUDE (title, company_id, location);
