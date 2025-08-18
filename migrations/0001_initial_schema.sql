-- Migration: 0001_initial_schema.sql
-- Created: 2025-08-18
-- Description: Create all initial tables for ExamGOAL application

-- Users table with role-based access
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) DEFAULT 'student' CHECK (role IN ('student', 'admin', 'super_admin')),
  target_exam VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Exam categories (JEE Main, NEET, etc.)
CREATE TABLE IF NOT EXISTS exam_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  duration INTEGER DEFAULT 180, -- minutes
  total_marks INTEGER DEFAULT 300,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Subjects under each exam category
CREATE TABLE IF NOT EXISTS subjects (
  id SERIAL PRIMARY KEY,
  exam_category_id INTEGER REFERENCES exam_categories(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Chapters within subjects
CREATE TABLE IF NOT EXISTS chapters (
  id SERIAL PRIMARY KEY,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  sequence_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Topics within chapters
CREATE TABLE IF NOT EXISTS topics (
  id SERIAL PRIMARY KEY,
  chapter_id INTEGER REFERENCES chapters(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  sequence_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Questions with multiple types
CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
  topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
  question_text TEXT NOT NULL,
  type VARCHAR(20) DEFAULT 'mcq' CHECK (type IN ('mcq', 'multi_select', 'numerical', 'assertion_reason')),
  difficulty VARCHAR(20) DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  options JSONB, -- For MCQ options
  correct_answer JSONB NOT NULL,
  explanation TEXT,
  image_url TEXT,
  marks DECIMAL(4,2) DEFAULT 4.00,
  negative_marks DECIMAL(4,2) DEFAULT 1.00,
  time_limit INTEGER DEFAULT 90, -- seconds
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Mock tests/Practice sets
CREATE TABLE IF NOT EXISTS mock_tests (
  id SERIAL PRIMARY KEY,
  exam_category_id INTEGER REFERENCES exam_categories(id),
  subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  duration INTEGER DEFAULT 180, -- minutes
  total_questions INTEGER DEFAULT 30,
  total_marks DECIMAL(6,2) DEFAULT 120.00,
  instructions TEXT,
  is_active BOOLEAN DEFAULT true,
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Questions included in mock tests
CREATE TABLE IF NOT EXISTS mock_test_questions (
  id SERIAL PRIMARY KEY,
  mock_test_id INTEGER REFERENCES mock_tests(id) ON DELETE CASCADE,
  question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
  sequence_order INTEGER DEFAULT 0,
  marks DECIMAL(4,2) DEFAULT 4.00,
  negative_marks DECIMAL(4,2) DEFAULT 1.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(mock_test_id, question_id)
);

-- Test attempts by users
CREATE TABLE IF NOT EXISTS test_attempts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  mock_test_id INTEGER REFERENCES mock_tests(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  start_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  end_time TIMESTAMP WITH TIME ZONE,
  time_spent INTEGER DEFAULT 0, -- seconds
  score DECIMAL(6,2) DEFAULT 0.00,
  total_marks DECIMAL(6,2),
  percentage DECIMAL(5,2) DEFAULT 0.00,
  correct_answers INTEGER DEFAULT 0,
  wrong_answers INTEGER DEFAULT 0,
  skipped_answers INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User answers for each question
CREATE TABLE IF NOT EXISTS user_answers (
  id SERIAL PRIMARY KEY,
  test_attempt_id INTEGER REFERENCES test_attempts(id) ON DELETE CASCADE,
  question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
  selected_options JSONB, -- For MCQ and multi-select
  numerical_answer DECIMAL(10,4), -- For numerical questions
  is_correct BOOLEAN DEFAULT false,
  marks_obtained DECIMAL(4,2) DEFAULT 0.00,
  time_spent INTEGER DEFAULT 0, -- seconds
  is_marked BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(test_attempt_id, question_id)
);

-- User progress tracking
CREATE TABLE IF NOT EXISTS user_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
  chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
  topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
  total_questions_attempted INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  wrong_answers INTEGER DEFAULT 0,
  average_score DECIMAL(5,2) DEFAULT 0.00,
  time_spent INTEGER DEFAULT 0, -- seconds
  last_practiced TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, subject_id)
);

-- Bookmarked questions
CREATE TABLE IF NOT EXISTS bookmarked_questions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, question_id)
);

-- Subscription plans
CREATE TABLE IF NOT EXISTS subscription_plans (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  duration INTEGER NOT NULL, -- days
  features JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User subscriptions
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  plan_id INTEGER REFERENCES subscription_plans(id),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'canceled', 'expired')),
  start_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  end_date TIMESTAMP WITH TIME ZONE,
  stripe_subscription_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payment history
CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  subscription_id INTEGER REFERENCES user_subscriptions(id),
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  stripe_payment_intent_id VARCHAR(255),
  payment_method VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_questions_subject_id ON questions(subject_id);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_questions_type ON questions(type);
CREATE INDEX IF NOT EXISTS idx_test_attempts_user_id ON test_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_test_attempts_status ON test_attempts(status);
CREATE INDEX IF NOT EXISTS idx_user_answers_test_attempt_id ON user_answers(test_attempt_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(status);

-- Insert initial exam categories
INSERT INTO exam_categories (name, description, duration, total_marks) VALUES
('JEE Main', 'Joint Entrance Examination for engineering admissions', 180, 300),
('JEE Advanced', 'Advanced level engineering entrance exam', 180, 372),
('NEET', 'National Eligibility cum Entrance Test for medical courses', 180, 720),
('SSC CGL', 'Staff Selection Commission Combined Graduate Level', 60, 200),
('GATE', 'Graduate Aptitude Test in Engineering', 180, 100)
ON CONFLICT (name) DO NOTHING;

-- Insert initial subjects for JEE Main
INSERT INTO subjects (exam_category_id, name, description) VALUES
((SELECT id FROM exam_categories WHERE name = 'JEE Main'), 'Physics', 'Physics for JEE Main'),
((SELECT id FROM exam_categories WHERE name = 'JEE Main'), 'Chemistry', 'Chemistry for JEE Main'),
((SELECT id FROM exam_categories WHERE name = 'JEE Main'), 'Mathematics', 'Mathematics for JEE Main')
ON CONFLICT DO NOTHING;

-- Insert initial subjects for NEET
INSERT INTO subjects (exam_category_id, name, description) VALUES
((SELECT id FROM exam_categories WHERE name = 'NEET'), 'Physics', 'Physics for NEET'),
((SELECT id FROM exam_categories WHERE name = 'NEET'), 'Chemistry', 'Chemistry for NEET'),
((SELECT id FROM exam_categories WHERE name = 'NEET'), 'Biology', 'Biology for NEET')
ON CONFLICT DO NOTHING;

-- Insert basic subscription plans
INSERT INTO subscription_plans (name, description, price, duration, features) VALUES
('Free Plan', 'Basic access with limited features', 0.00, 30, '{"tests_per_month": 5, "subjects": 1, "analytics": false}'),
('Premium Monthly', 'Full access to all features', 19.99, 30, '{"tests_per_month": -1, "subjects": -1, "analytics": true, "performance_insights": true}'),
('Premium Yearly', 'Full access with yearly savings', 199.99, 365, '{"tests_per_month": -1, "subjects": -1, "analytics": true, "performance_insights": true, "priority_support": true}')
ON CONFLICT DO NOTHING;

COMMENT ON TABLE users IS 'User accounts with role-based access control';
COMMENT ON TABLE exam_categories IS 'Different competitive exam categories';
COMMENT ON TABLE subjects IS 'Subjects within each exam category';
COMMENT ON TABLE questions IS 'Question bank with multiple question types';
COMMENT ON TABLE test_attempts IS 'User test sessions and results';
COMMENT ON TABLE user_progress IS 'Subject-wise progress tracking';
COMMENT ON TABLE subscription_plans IS 'Available subscription tiers';