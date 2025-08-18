-- Migration: 0004_advanced_features.sql
-- Created: 2025-08-18
-- Description: Add advanced features like analytics, notifications, and admin tools

-- User sessions for detailed tracking
CREATE TABLE IF NOT EXISTS user_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  session_token VARCHAR(255) UNIQUE NOT NULL,
  ip_address INET,
  user_agent TEXT,
  is_active BOOLEAN DEFAULT true,
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Notifications system
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  is_read BOOLEAN DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- System settings
CREATE TABLE IF NOT EXISTS system_settings (
  id SERIAL PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  category VARCHAR(50) DEFAULT 'general',
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit logs for admin actions
CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id VARCHAR(50),
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Question tags for better organization
CREATE TABLE IF NOT EXISTS question_tags (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  color VARCHAR(7) DEFAULT '#007bff',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Many-to-many relationship for questions and tags
CREATE TABLE IF NOT EXISTS question_tag_relations (
  question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
  tag_id INTEGER REFERENCES question_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (question_id, tag_id)
);

-- Performance analytics tables
CREATE TABLE IF NOT EXISTS daily_stats (
  id SERIAL PRIMARY KEY,
  date DATE UNIQUE NOT NULL,
  new_users INTEGER DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  tests_attempted INTEGER DEFAULT 0,
  tests_completed INTEGER DEFAULT 0,
  total_questions_answered INTEGER DEFAULT 0,
  average_score DECIMAL(5,2) DEFAULT 0,
  revenue DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Study streaks tracking
CREATE TABLE IF NOT EXISTS user_streaks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Question difficulty analytics
CREATE TABLE IF NOT EXISTS question_analytics (
  id SERIAL PRIMARY KEY,
  question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE UNIQUE,
  total_attempts INTEGER DEFAULT 0,
  correct_attempts INTEGER DEFAULT 0,
  average_time_spent INTEGER DEFAULT 0, -- seconds
  difficulty_rating DECIMAL(3,2), -- calculated difficulty based on performance
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User feedback and reports
CREATE TABLE IF NOT EXISTS user_feedback (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  question_id INTEGER REFERENCES questions(id) ON DELETE SET NULL,
  feedback_type VARCHAR(50) CHECK (feedback_type IN ('bug_report', 'content_error', 'suggestion', 'general')),
  subject VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  admin_response TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Learning paths for structured curriculum
CREATE TABLE IF NOT EXISTS learning_paths (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  exam_category_id INTEGER REFERENCES exam_categories(id),
  difficulty_level VARCHAR(20) DEFAULT 'beginner' CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  estimated_duration INTEGER, -- hours
  sequence_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Learning path steps
CREATE TABLE IF NOT EXISTS learning_path_steps (
  id SERIAL PRIMARY KEY,
  learning_path_id INTEGER REFERENCES learning_paths(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  content_type VARCHAR(50) CHECK (content_type IN ('theory', 'practice', 'mock_test', 'quiz')),
  content_id INTEGER, -- references to mock_tests or other content
  sequence_order INTEGER DEFAULT 0,
  is_mandatory BOOLEAN DEFAULT true,
  estimated_time INTEGER DEFAULT 0, -- minutes
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User progress in learning paths
CREATE TABLE IF NOT EXISTS user_learning_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  learning_path_id INTEGER REFERENCES learning_paths(id) ON DELETE CASCADE,
  current_step_id INTEGER REFERENCES learning_path_steps(id) ON DELETE SET NULL,
  completed_steps INTEGER DEFAULT 0,
  total_steps INTEGER DEFAULT 0,
  progress_percentage DECIMAL(5,2) DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  last_accessed TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, learning_path_id)
);

-- Insert initial system settings
INSERT INTO system_settings (key, value, description, category, is_public) VALUES
('app_name', '"ExamGOAL"', 'Application name', 'general', true),
('app_version', '"1.0.0"', 'Current application version', 'general', true),
('maintenance_mode', 'false', 'Enable maintenance mode', 'system', false),
('registration_enabled', 'true', 'Allow new user registrations', 'auth', false),
('default_test_duration', '180', 'Default test duration in minutes', 'testing', false),
('max_file_upload_size', '10485760', 'Maximum file upload size in bytes', 'system', false),
('email_notifications_enabled', 'true', 'Enable email notifications', 'notifications', false),
('analytics_enabled', 'true', 'Enable analytics tracking', 'analytics', false)
ON CONFLICT (key) DO NOTHING;

-- Insert sample question tags
INSERT INTO question_tags (name, description, color) VALUES
('Formula Heavy', 'Questions requiring multiple formulas', '#ff6b6b'),
('Conceptual', 'Questions testing conceptual understanding', '#4ecdc4'),
('Problem Solving', 'Multi-step problem solving questions', '#45b7d1'),
('Memory Based', 'Questions requiring memorization', '#f9ca24'),
('Application', 'Real-world application questions', '#6c5ce7'),
('Previous Year', 'Questions from previous year papers', '#a55eea'),
('Important', 'High-priority questions for exam preparation', '#26de81'),
('Tricky', 'Questions with common pitfalls', '#fd79a8')
ON CONFLICT (name) DO NOTHING;

-- Create sample learning path
INSERT INTO learning_paths (name, description, exam_category_id, difficulty_level, estimated_duration, sequence_order) VALUES
(
  'JEE Main Physics Mastery',
  'Complete physics preparation for JEE Main with structured learning approach',
  (SELECT id FROM exam_categories WHERE name = 'JEE Main'),
  'intermediate',
  120,
  1
),
(
  'NEET Biology Foundation',
  'Comprehensive biology preparation starting from basics',
  (SELECT id FROM exam_categories WHERE name = 'NEET'),
  'beginner',
  150,
  1
)
ON CONFLICT DO NOTHING;

-- Insert learning path steps
INSERT INTO learning_path_steps (learning_path_id, title, description, content_type, sequence_order, estimated_time) VALUES
(
  (SELECT id FROM learning_paths WHERE name = 'JEE Main Physics Mastery'),
  'Mechanics Fundamentals',
  'Study basic concepts of mechanics including kinematics and dynamics',
  'theory',
  1,
  240
),
(
  (SELECT id FROM learning_paths WHERE name = 'JEE Main Physics Mastery'),
  'Mechanics Practice',
  'Solve practice questions on mechanics',
  'practice',
  2,
  180
),
(
  (SELECT id FROM learning_paths WHERE name = 'JEE Main Physics Mastery'),
  'Mechanics Mock Test',
  'Take comprehensive test on mechanics',
  'mock_test',
  3,
  120
)
ON CONFLICT DO NOTHING;

-- Create indexes for new tables
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_active ON user_sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_daily_stats_date ON daily_stats(date);
CREATE INDEX IF NOT EXISTS idx_user_feedback_user_id ON user_feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_user_feedback_status ON user_feedback(status);
CREATE INDEX IF NOT EXISTS idx_learning_progress_user_id ON user_learning_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_question_analytics_question_id ON question_analytics(question_id);

-- Add triggers for new tables
CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON system_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_streaks_updated_at BEFORE UPDATE ON user_streaks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_feedback_updated_at BEFORE UPDATE ON user_feedback
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON learning_paths
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update question analytics after each attempt
CREATE OR REPLACE FUNCTION update_question_analytics()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO question_analytics (question_id, total_attempts, correct_attempts, average_time_spent)
    VALUES (NEW.question_id, 1, CASE WHEN NEW.is_correct THEN 1 ELSE 0 END, NEW.time_spent)
    ON CONFLICT (question_id) DO UPDATE SET
        total_attempts = question_analytics.total_attempts + 1,
        correct_attempts = question_analytics.correct_attempts + CASE WHEN NEW.is_correct THEN 1 ELSE 0 END,
        average_time_spent = (question_analytics.average_time_spent * question_analytics.total_attempts + NEW.time_spent) / (question_analytics.total_attempts + 1),
        difficulty_rating = (question_analytics.correct_attempts::decimal / (question_analytics.total_attempts + 1)) * 100,
        last_updated = CURRENT_TIMESTAMP;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_question_analytics 
AFTER INSERT OR UPDATE ON user_answers
FOR EACH ROW EXECUTE FUNCTION update_question_analytics();

-- Function to update user streaks
CREATE OR REPLACE FUNCTION update_user_streak()
RETURNS TRIGGER AS $$
DECLARE
    last_date DATE;
    current_date DATE;
BEGIN
    current_date := CURRENT_DATE;
    
    SELECT last_activity_date INTO last_date
    FROM user_streaks 
    WHERE user_id = NEW.user_id;
    
    IF last_date IS NULL THEN
        -- First activity
        INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_activity_date)
        VALUES (NEW.user_id, 1, 1, current_date);
    ELSIF last_date = current_date - INTERVAL '1 day' THEN
        -- Consecutive day
        UPDATE user_streaks 
        SET current_streak = current_streak + 1,
            longest_streak = GREATEST(longest_streak, current_streak + 1),
            last_activity_date = current_date,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = NEW.user_id;
    ELSIF last_date < current_date - INTERVAL '1 day' THEN
        -- Streak broken
        UPDATE user_streaks 
        SET current_streak = 1,
            last_activity_date = current_date,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = NEW.user_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_user_streak
AFTER INSERT ON test_attempts
FOR EACH ROW EXECUTE FUNCTION update_user_streak();

COMMENT ON TABLE user_sessions IS 'Track user login sessions for security and analytics';
COMMENT ON TABLE notifications IS 'System notifications for users';
COMMENT ON TABLE system_settings IS 'Configurable system settings';
COMMENT ON TABLE audit_logs IS 'Audit trail for administrative actions';
COMMENT ON TABLE question_tags IS 'Tags for categorizing questions';
COMMENT ON TABLE daily_stats IS 'Daily aggregated statistics for analytics';
COMMENT ON TABLE user_streaks IS 'Track user study streaks';
COMMENT ON TABLE learning_paths IS 'Structured learning curricula';
COMMENT ON TABLE user_feedback IS 'User feedback and bug reports';