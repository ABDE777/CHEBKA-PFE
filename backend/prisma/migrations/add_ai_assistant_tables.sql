-- Migration: Add AI Assistant and Structured CV Data Tables
-- Run this after creating the Python service

-- Table for structured CV data extracted by Python service
CREATE TABLE IF NOT EXISTS cv_structured_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL UNIQUE REFERENCES documents(id) ON DELETE CASCADE,
    extracted_skills JSONB DEFAULT '[]'::jsonb,        -- Array of {name, category, confidence}
    extracted_experience JSONB DEFAULT '[]'::jsonb,    -- Array of work experience entries
    extracted_education JSONB DEFAULT '[]'::jsonb,       -- Array of education entries
    raw_text TEXT,                                      -- Full extracted text
    parsed_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cv_structured_data_document_id ON cv_structured_data(document_id);

-- AI Chat Sessions for CV Assistant
CREATE TABLE IF NOT EXISTS ai_chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_type VARCHAR(50) NOT NULL DEFAULT 'cv_assistant', 
    -- Types: 'cv_assistant', 'job_matching', 'resume_review', 'interview_prep'
    status VARCHAR(20) NOT NULL DEFAULT 'active',       -- 'active', 'closed', 'archived'
    context_data JSONB,                                 -- Store relevant document IDs, job IDs, etc.
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_chat_sessions_user_id ON ai_chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_chat_sessions_status ON ai_chat_sessions(status);

-- AI Chat Messages
CREATE TABLE IF NOT EXISTS ai_chat_messages (
    id BIGSERIAL PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES ai_chat_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    -- Context used for this response (which documents, jobs, etc. were referenced)
    context_used JSONB DEFAULT '{}'::jsonb,
    -- For job recommendations: store suggested job IDs
    suggested_jobs JSONB DEFAULT '[]'::jsonb,
    -- For resume improvements: store specific suggestions
    suggestions JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_chat_messages_session_id ON ai_chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_chat_messages_created_at ON ai_chat_messages(created_at);

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ai_chat_sessions_updated_at ON ai_chat_sessions;
CREATE TRIGGER trg_ai_chat_sessions_updated_at
    BEFORE UPDATE ON ai_chat_sessions
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Add updated_at trigger to cv_structured_data
DROP TRIGGER IF EXISTS trg_cv_structured_data_updated_at ON cv_structured_data;
CREATE TRIGGER trg_cv_structured_data_updated_at
    BEFORE UPDATE ON cv_structured_data
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Add embedding_status and parse_status check constraints if not exists
-- Note: These might already exist from init.sql
ALTER TABLE documents 
    DROP CONSTRAINT IF EXISTS documents_parse_status_check,
    ADD CONSTRAINT documents_parse_status_check 
    CHECK (parse_status IN ('pending', 'processing', 'completed', 'failed'));

ALTER TABLE documents 
    DROP CONSTRAINT IF EXISTS documents_embedding_status_check,
    ADD CONSTRAINT documents_embedding_status_check 
    CHECK (embedding_status IN ('pending', 'processing', 'completed', 'failed'));

-- Update Prisma schema to include these models
-- (You'll need to run: npx prisma migrate dev or npx prisma db push)
