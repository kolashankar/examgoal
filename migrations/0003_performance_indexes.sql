-- Migration: 0003_performance_indexes.sql
-- Created: 2025-08-18
-- Description: Add additional indexes and optimizations for better performance

-- Additional indexes for frequently queried columns
CREATE INDEX IF NOT EXISTS idx_chapters_subject_id ON chapters(subject_id);
CREATE INDEX IF NOT EXISTS idx_topics_chapter_id ON topics(chapter_id);
CREATE INDEX IF NOT EXISTS idx_questions_chapter_id ON questions(chapter_id);
CREATE INDEX IF NOT EXISTS idx_questions_topic_id ON questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_created_by ON questions(created_by);
CREATE INDEX IF NOT EXISTS idx_questions_is_active ON questions(is_active);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_questions_subject_difficulty ON questions(subject_id, difficulty);
CREATE INDEX IF NOT EXISTS idx_questions_type_active ON questions(type, is_active);
CREATE INDEX IF NOT EXISTS idx_test_attempts_user_status ON test_attempts(user_id, status);
CREATE INDEX IF NOT EXISTS idx_user_answers_attempt_question ON user_answers(test_attempt_id, question_id);

-- Mock test related indexes
CREATE INDEX IF NOT EXISTS idx_mock_tests_category_id ON mock_tests(exam_category_id);
CREATE INDEX IF NOT EXISTS idx_mock_tests_subject_id ON mock_tests(subject_id);
CREATE INDEX IF NOT EXISTS idx_mock_tests_created_by ON mock_tests(created_by);
CREATE INDEX IF NOT EXISTS idx_mock_test_questions_test_id ON mock_test_questions(mock_test_id);
CREATE INDEX IF NOT EXISTS idx_mock_test_questions_question_id ON mock_test_questions(question_id);

-- Progress and analytics indexes
CREATE INDEX IF NOT EXISTS idx_user_progress_user_subject ON user_progress(user_id, subject_id);
CREATE INDEX IF NOT EXISTS idx_bookmarked_questions_user_id ON bookmarked_questions(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- Time-based indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_test_attempts_created_at ON test_attempts(created_at);
CREATE INDEX IF NOT EXISTS idx_test_attempts_start_time ON test_attempts(start_time);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);

-- Partial indexes for active records only
CREATE INDEX IF NOT EXISTS idx_active_questions ON questions(subject_id, type) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_active_mock_tests ON mock_tests(exam_category_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_active_subscription_plans ON subscription_plans(price) WHERE is_active = true;

-- Add database constraints for data integrity
ALTER TABLE questions ADD CONSTRAINT check_marks_positive CHECK (marks > 0);
ALTER TABLE questions ADD CONSTRAINT check_negative_marks_non_negative CHECK (negative_marks >= 0);
ALTER TABLE test_attempts ADD CONSTRAINT check_score_non_negative CHECK (score >= 0);
ALTER TABLE test_attempts ADD CONSTRAINT check_percentage_range CHECK (percentage >= 0 AND percentage <= 100);
ALTER TABLE subscription_plans ADD CONSTRAINT check_price_non_negative CHECK (price >= 0);
ALTER TABLE payments ADD CONSTRAINT check_amount_positive CHECK (amount > 0);

-- Create views for common queries
CREATE OR REPLACE VIEW question_stats AS
SELECT 
  s.name as subject_name,
  q.difficulty,
  q.type,
  COUNT(*) as question_count,
  AVG(CASE WHEN ua.is_correct THEN 100.0 ELSE 0.0 END) as average_score
FROM questions q
LEFT JOIN subjects s ON q.subject_id = s.id
LEFT JOIN user_answers ua ON q.id = ua.question_id
WHERE q.is_active = true
GROUP BY s.name, q.difficulty, q.type;

CREATE OR REPLACE VIEW user_performance_summary AS
SELECT 
  u.id as user_id,
  u.first_name || ' ' || u.last_name as full_name,
  u.email,
  COUNT(ta.id) as total_attempts,
  AVG(ta.score) as average_score,
  MAX(ta.score) as best_score,
  SUM(ta.time_spent) / 3600.0 as total_hours,
  COUNT(CASE WHEN ta.status = 'completed' THEN 1 END) as completed_tests
FROM users u
LEFT JOIN test_attempts ta ON u.id = ta.user_id
WHERE u.role = 'student'
GROUP BY u.id, u.first_name, u.last_name, u.email;

CREATE OR REPLACE VIEW subject_performance AS
SELECT 
  s.name as subject_name,
  ec.name as exam_category,
  COUNT(DISTINCT q.id) as total_questions,
  COUNT(DISTINCT ta.id) as total_attempts,
  AVG(ta.score) as average_score,
  COUNT(DISTINCT ta.user_id) as unique_students
FROM subjects s
LEFT JOIN exam_categories ec ON s.exam_category_id = ec.id
LEFT JOIN questions q ON s.id = q.subject_id AND q.is_active = true
LEFT JOIN mock_tests mt ON s.id = mt.subject_id
LEFT JOIN test_attempts ta ON mt.id = ta.mock_test_id AND ta.status = 'completed'
GROUP BY s.id, s.name, ec.name;

-- Add triggers for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exam_categories_updated_at BEFORE UPDATE ON exam_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subjects_updated_at BEFORE UPDATE ON subjects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chapters_updated_at BEFORE UPDATE ON chapters
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_topics_updated_at BEFORE UPDATE ON topics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_questions_updated_at BEFORE UPDATE ON questions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mock_tests_updated_at BEFORE UPDATE ON mock_tests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_test_attempts_updated_at BEFORE UPDATE ON test_attempts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_answers_updated_at BEFORE UPDATE ON user_answers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_progress_updated_at BEFORE UPDATE ON user_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscription_plans_updated_at BEFORE UPDATE ON subscription_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at BEFORE UPDATE ON user_subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant appropriate permissions
GRANT SELECT ON question_stats TO PUBLIC;
GRANT SELECT ON user_performance_summary TO PUBLIC;
GRANT SELECT ON subject_performance TO PUBLIC;

-- Comments for documentation
COMMENT ON VIEW question_stats IS 'Statistics about questions by subject, difficulty, and type';
COMMENT ON VIEW user_performance_summary IS 'Performance summary for all student users';
COMMENT ON VIEW subject_performance IS 'Performance metrics by subject and exam category';
COMMENT ON FUNCTION update_updated_at_column() IS 'Trigger function to automatically update updated_at timestamp';