-- Enhanced Projects System Migration
-- This migration adds comprehensive project management features

-- Project Categories
CREATE TABLE IF NOT EXISTS project_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(7), -- hex color code
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Insert default categories
INSERT INTO project_categories (name, description, icon, color) VALUES
('Software Development', 'Projects focused on building software applications and systems', 'code', '#3B82F6'),
('Marketing', 'Marketing campaigns, branding, and promotional projects', 'megaphone', '#10B981'),
('Research', 'Research studies, analysis, and academic projects', 'microscope', '#8B5CF6'),
('Design', 'UI/UX design, graphic design, and creative projects', 'palette', '#F59E0B'),
('Business', 'Business strategy, consulting, and management projects', 'briefcase', '#EF4444'),
('Education', 'Educational content, training, and learning projects', 'graduation-cap', '#06B6D4')
ON CONFLICT (name) DO NOTHING;

-- Project Templates
CREATE TABLE IF NOT EXISTS project_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID REFERENCES project_categories(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT true,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Template Tasks (predefined tasks for templates)
CREATE TABLE IF NOT EXISTS template_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  template_id UUID REFERENCES project_templates(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  estimated_hours INTEGER,
  priority INTEGER DEFAULT 1, -- 1=low, 2=medium, 3=high, 4=critical
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Template Roles (predefined roles for templates)
CREATE TABLE IF NOT EXISTS template_roles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  template_id UUID REFERENCES project_templates(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  required_skills JSONB, -- array of required skill objects
  is_required BOOLEAN DEFAULT false,
  max_members INTEGER,
  created_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Project Tasks
CREATE TABLE IF NOT EXISTS project_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  parent_task_id UUID REFERENCES project_tasks(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'todo', -- todo, in_progress, review, completed, cancelled
  priority INTEGER DEFAULT 1, -- 1=low, 2=medium, 3=high, 4=critical
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  due_date TIMESTAMPTZ(6),
  estimated_hours INTEGER,
  actual_hours INTEGER,
  progress_pct DECIMAL(5,2) DEFAULT 0,
  order_index INTEGER DEFAULT 0,
  tags TEXT[], -- array of tags
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Task Dependencies
CREATE TABLE IF NOT EXISTS task_dependencies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID REFERENCES project_tasks(id) ON DELETE CASCADE,
  depends_on_task_id UUID REFERENCES project_tasks(id) ON DELETE CASCADE,
  dependency_type VARCHAR(50) DEFAULT 'finish_to_start', -- finish_to_start, start_to_start, finish_to_finish, start_to_finish
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  UNIQUE(task_id, depends_on_task_id)
);

-- Task Comments
CREATE TABLE IF NOT EXISTS task_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID REFERENCES project_tasks(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  parent_comment_id UUID REFERENCES task_comments(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Task Attachments
CREATE TABLE IF NOT EXISTS task_attachments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID REFERENCES project_tasks(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  file_name VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  file_size BIGINT,
  mime_type VARCHAR(100),
  created_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Project Discussions
CREATE TABLE IF NOT EXISTS project_discussions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(100), -- general, update, question, issue, announcement
  is_pinned BOOLEAN DEFAULT false,
  is_locked BOOLEAN DEFAULT false,
  reply_count INTEGER DEFAULT 0,
  last_reply_at TIMESTAMPTZ(6),
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Discussion Replies
CREATE TABLE IF NOT EXISTS discussion_replies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  discussion_id UUID REFERENCES project_discussions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  parent_reply_id UUID REFERENCES discussion_replies(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Project Files
CREATE TABLE IF NOT EXISTS project_files (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  file_name VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  file_size BIGINT,
  mime_type VARCHAR(100),
  description TEXT,
  version INTEGER DEFAULT 1,
  parent_file_id UUID REFERENCES project_files(id) ON DELETE SET NULL, -- for versioning
  folder_path VARCHAR(500), -- for folder organization
  tags TEXT[],
  is_public BOOLEAN DEFAULT true, -- visibility within project
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Project Budget
CREATE TABLE IF NOT EXISTS project_budget (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  category VARCHAR(100) NOT NULL, -- personnel, equipment, software, marketing, other
  allocated_amount DECIMAL(12,2) NOT NULL,
  spent_amount DECIMAL(12,2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'USD',
  description TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Budget Transactions
CREATE TABLE IF NOT EXISTS budget_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  budget_id UUID REFERENCES project_budget(id) ON DELETE CASCADE,
  amount DECIMAL(12,2) NOT NULL,
  type VARCHAR(50) NOT NULL, -- expense, income, adjustment
  description TEXT NOT NULL,
  receipt_url VARCHAR(500),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Project Interviews
CREATE TABLE IF NOT EXISTS project_interviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  applicant_id UUID REFERENCES users(id) ON DELETE CASCADE,
  interviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  scheduled_at TIMESTAMPTZ(6),
  duration_minutes INTEGER DEFAULT 60,
  status VARCHAR(50) DEFAULT 'scheduled', -- scheduled, completed, cancelled, no_show
  interview_type VARCHAR(50) DEFAULT 'video', -- video, phone, in_person
  meeting_url VARCHAR(500),
  notes TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  decision VARCHAR(50), -- hired, rejected, pending
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- User Availability
CREATE TABLE IF NOT EXISTS user_availability (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0=Sunday, 6=Saturday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  timezone VARCHAR(50) DEFAULT 'UTC',
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ(6) DEFAULT now(),
  updated_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Role Permissions
CREATE TABLE IF NOT EXISTS role_permissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  role_name VARCHAR(50) NOT NULL, -- owner, admin, member, viewer
  permission VARCHAR(100) NOT NULL, -- create_tasks, edit_tasks, delete_tasks, manage_members, etc.
  description TEXT,
  created_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Insert default role permissions
INSERT INTO role_permissions (role_name, permission, description) VALUES
('owner', 'project_full_control', 'Full control over the project'),
('owner', 'delete_project', 'Can delete the project'),
('admin', 'manage_members', 'Can add/remove members'),
('admin', 'manage_budget', 'Can manage project budget'),
('admin', 'create_tasks', 'Can create tasks'),
('admin', 'edit_all_tasks', 'Can edit any task'),
('admin', 'delete_all_tasks', 'Can delete any task'),
('member', 'create_tasks', 'Can create tasks'),
('member', 'edit_own_tasks', 'Can edit own tasks'),
('member', 'delete_own_tasks', 'Can delete own tasks'),
('member', 'upload_files', 'Can upload files'),
('member', 'participate_discussions', 'Can participate in discussions'),
('viewer', 'view_project', 'Can view project details'),
('viewer', 'view_tasks', 'Can view tasks'),
('viewer', 'view_files', 'Can view files'),
('viewer', 'view_discussions', 'Can view discussions')
ON CONFLICT (role_name, permission) DO NOTHING;

-- Performance Metrics
CREATE TABLE IF NOT EXISTS performance_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  metric_type VARCHAR(50) NOT NULL, -- tasks_completed, hours_worked, quality_score, etc.
  metric_value DECIMAL(10,2) NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  created_at TIMESTAMPTZ(6) DEFAULT now()
);

-- Enhance existing projects table
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES project_categories(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS template_id UUID REFERENCES project_templates(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS github_url VARCHAR(500),
ADD COLUMN IF NOT EXISTS deadline DATE,
ADD COLUMN IF NOT EXISTS location VARCHAR(255),
ADD COLUMN IF NOT EXISTS interview_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS budget_total DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'USD',
ADD COLUMN IF NOT EXISTS tags TEXT[];

-- Enhance existing project_members table
ALTER TABLE project_members 
ADD COLUMN IF NOT EXISTS permission_level VARCHAR(50) DEFAULT 'member',
ADD COLUMN IF NOT EXISTS availability_schedule JSONB, -- store availability as JSON
ADD COLUMN IF NOT EXISTS performance_score DECIMAL(3,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS joined_at TIMESTAMPTZ(6) DEFAULT now(),
ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES project_roles(id) ON DELETE SET NULL;

-- Enhance existing progress_items table
ALTER TABLE progress_items 
ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS due_date TIMESTAMPTZ(6),
ADD COLUMN IF NOT EXISTS estimated_hours INTEGER,
ADD COLUMN IF NOT EXISTS actual_hours INTEGER,
ADD COLUMN IF NOT EXISTS dependencies JSONB, -- array of dependent item IDs
ADD COLUMN IF NOT EXISTS order_index INTEGER DEFAULT 0;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_project_tasks_project_id ON project_tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_project_tasks_assigned_to ON project_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_project_tasks_status ON project_tasks(status);
CREATE INDEX IF NOT EXISTS idx_project_discussions_project_id ON project_discussions(project_id);
CREATE INDEX IF NOT EXISTS idx_project_files_project_id ON project_files(project_id);
CREATE INDEX IF NOT EXISTS idx_project_interviews_project_id ON project_interviews(project_id);
CREATE INDEX IF NOT EXISTS idx_user_availability_user_id ON user_availability(user_id);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_user_project ON performance_metrics(user_id, project_id);
