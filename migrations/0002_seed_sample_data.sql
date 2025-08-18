-- Migration: 0002_seed_sample_data.sql
-- Created: 2025-08-18
-- Description: Insert sample data for testing and demonstration

-- Insert sample chapters for Physics (JEE Main)
INSERT INTO chapters (subject_id, name, description, sequence_order) VALUES
((SELECT id FROM subjects WHERE name = 'Physics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Mechanics', 'Laws of motion, work, energy and power', 1),
((SELECT id FROM subjects WHERE name = 'Physics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Thermodynamics', 'Heat, temperature and thermal properties', 2),
((SELECT id FROM subjects WHERE name = 'Physics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Electromagnetism', 'Electric and magnetic fields, electromagnetic induction', 3),
((SELECT id FROM subjects WHERE name = 'Physics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Optics', 'Ray optics, wave optics, and optical instruments', 4),
((SELECT id FROM subjects WHERE name = 'Physics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Modern Physics', 'Atomic structure, nuclear physics, quantum mechanics', 5)
ON CONFLICT DO NOTHING;

-- Insert sample chapters for Chemistry (JEE Main)
INSERT INTO chapters (subject_id, name, description, sequence_order) VALUES
((SELECT id FROM subjects WHERE name = 'Chemistry' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Physical Chemistry', 'Chemical kinetics, thermodynamics, equilibrium', 1),
((SELECT id FROM subjects WHERE name = 'Chemistry' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Inorganic Chemistry', 'Periodic table, chemical bonding, coordination compounds', 2),
((SELECT id FROM subjects WHERE name = 'Chemistry' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Organic Chemistry', 'Hydrocarbons, functional groups, biomolecules', 3)
ON CONFLICT DO NOTHING;

-- Insert sample chapters for Mathematics (JEE Main)
INSERT INTO chapters (subject_id, name, description, sequence_order) VALUES
((SELECT id FROM subjects WHERE name = 'Mathematics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Algebra', 'Complex numbers, quadratic equations, sequences and series', 1),
((SELECT id FROM subjects WHERE name = 'Mathematics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Calculus', 'Limits, continuity, differentiation, integration', 2),
((SELECT id FROM subjects WHERE name = 'Mathematics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Coordinate Geometry', '2D and 3D geometry, circles, parabolas', 3),
((SELECT id FROM subjects WHERE name = 'Mathematics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Trigonometry', 'Trigonometric functions, identities, equations', 4),
((SELECT id FROM subjects WHERE name = 'Mathematics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')), 'Probability and Statistics', 'Probability theory, statistical analysis', 5)
ON CONFLICT DO NOTHING;

-- Insert sample topics for Physics - Mechanics
INSERT INTO topics (chapter_id, name, description, sequence_order) VALUES
((SELECT id FROM chapters WHERE name = 'Mechanics'), 'Kinematics', 'Motion in one and two dimensions', 1),
((SELECT id FROM chapters WHERE name = 'Mechanics'), 'Laws of Motion', 'Newton''s laws and their applications', 2),
((SELECT id FROM chapters WHERE name = 'Mechanics'), 'Work, Energy and Power', 'Work-energy theorem, conservation of energy', 3),
((SELECT id FROM chapters WHERE name = 'Mechanics'), 'Rotational Motion', 'Angular velocity, moment of inertia', 4)
ON CONFLICT DO NOTHING;

-- Insert sample questions for Physics - Mechanics
INSERT INTO questions (subject_id, chapter_id, topic_id, question_text, type, difficulty, options, correct_answer, explanation, marks, negative_marks) VALUES
(
  (SELECT id FROM subjects WHERE name = 'Physics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')),
  (SELECT id FROM chapters WHERE name = 'Mechanics'),
  (SELECT id FROM topics WHERE name = 'Kinematics'),
  'A particle moves in a straight line with constant acceleration. If its initial velocity is 10 m/s and after 4 seconds its velocity becomes 30 m/s, what is the acceleration?',
  'mcq',
  'medium',
  '[
    {"id": "a", "text": "4 m/s²"},
    {"id": "b", "text": "5 m/s²"},
    {"id": "c", "text": "6 m/s²"},
    {"id": "d", "text": "7 m/s²"}
  ]',
  '{"correct_option": "b", "value": 5}',
  'Using v = u + at, we have 30 = 10 + a×4, which gives a = 5 m/s²',
  4.00,
  1.00
),
(
  (SELECT id FROM subjects WHERE name = 'Physics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')),
  (SELECT id FROM chapters WHERE name = 'Mechanics'),
  (SELECT id FROM topics WHERE name = 'Laws of Motion'),
  'A block of mass 5 kg is placed on a rough horizontal surface. The coefficient of friction is 0.3. What is the minimum force required to move the block?',
  'numerical',
  'medium',
  NULL,
  '{"numerical_value": 14.7, "unit": "N", "tolerance": 0.1}',
  'Minimum force = μmg = 0.3 × 5 × 9.8 = 14.7 N',
  4.00,
  1.00
),
(
  (SELECT id FROM subjects WHERE name = 'Physics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')),
  (SELECT id FROM chapters WHERE name = 'Mechanics'),
  (SELECT id FROM topics WHERE name = 'Work, Energy and Power'),
  'Which of the following statements about work are correct? (Select all that apply)',
  'multi_select',
  'hard',
  '[
    {"id": "a", "text": "Work done by friction is always negative"},
    {"id": "b", "text": "Work done by conservative forces is path independent"},
    {"id": "c", "text": "Work done by a force can be zero even if displacement is non-zero"},
    {"id": "d", "text": "Work is a scalar quantity"}
  ]',
  '{"correct_options": ["b", "c", "d"]}',
  'Friction can do positive work, conservative forces are path independent, work can be zero when force is perpendicular to displacement, and work is indeed scalar',
  4.00,
  1.00
)
ON CONFLICT DO NOTHING;

-- Insert sample questions for Mathematics - Algebra
INSERT INTO questions (subject_id, chapter_id, topic_id, question_text, type, difficulty, options, correct_answer, explanation, marks, negative_marks) VALUES
(
  (SELECT id FROM subjects WHERE name = 'Mathematics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')),
  (SELECT id FROM chapters WHERE name = 'Algebra'),
  NULL,
  'Find the sum of the first 20 terms of the arithmetic progression: 3, 7, 11, 15, ...',
  'mcq',
  'easy',
  '[
    {"id": "a", "text": "820"},
    {"id": "b", "text": "840"},
    {"id": "c", "text": "860"},
    {"id": "d", "text": "880"}
  ]',
  '{"correct_option": "c", "value": 860}',
  'First term a = 3, common difference d = 4. Sum = n/2[2a + (n-1)d] = 10[6 + 76] = 860',
  4.00,
  1.00
),
(
  (SELECT id FROM subjects WHERE name = 'Mathematics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')),
  (SELECT id FROM chapters WHERE name = 'Algebra'),
  NULL,
  'Solve for x: x² - 5x + 6 = 0',
  'multi_select',
  'easy',
  '[
    {"id": "a", "text": "x = 1"},
    {"id": "b", "text": "x = 2"},
    {"id": "c", "text": "x = 3"},
    {"id": "d", "text": "x = 6"}
  ]',
  '{"correct_options": ["b", "c"]}',
  'Factoring: (x-2)(x-3) = 0, so x = 2 or x = 3',
  4.00,
  1.00
)
ON CONFLICT DO NOTHING;

-- Insert sample questions for Chemistry
INSERT INTO questions (subject_id, chapter_id, question_text, type, difficulty, options, correct_answer, explanation, marks, negative_marks) VALUES
(
  (SELECT id FROM subjects WHERE name = 'Chemistry' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')),
  (SELECT id FROM chapters WHERE name = 'Physical Chemistry'),
  'What is the unit of rate constant for a first-order reaction?',
  'mcq',
  'medium',
  '[
    {"id": "a", "text": "mol L⁻¹ s⁻¹"},
    {"id": "b", "text": "s⁻¹"},
    {"id": "c", "text": "L mol⁻¹ s⁻¹"},
    {"id": "d", "text": "mol s⁻¹"}
  ]',
  '{"correct_option": "b"}',
  'For first-order reaction, rate = k[A], so k has units of s⁻¹',
  4.00,
  1.00
),
(
  (SELECT id FROM subjects WHERE name = 'Chemistry' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main')),
  (SELECT id FROM chapters WHERE name = 'Inorganic Chemistry'),
  'Which of the following elements has the highest electronegativity?',
  'mcq',
  'easy',
  '[
    {"id": "a", "text": "Fluorine"},
    {"id": "b", "text": "Oxygen"},
    {"id": "c", "text": "Nitrogen"},
    {"id": "d", "text": "Chlorine"}
  ]',
  '{"correct_option": "a"}',
  'Fluorine has the highest electronegativity (4.0 on Pauling scale)',
  4.00,
  1.00
)
ON CONFLICT DO NOTHING;

-- Create sample mock tests
INSERT INTO mock_tests (exam_category_id, name, description, duration, total_questions, total_marks) VALUES
(
  (SELECT id FROM exam_categories WHERE name = 'JEE Main'),
  'JEE Main Mock Test 1',
  'Full length mock test covering Physics, Chemistry, and Mathematics',
  180,
  90,
  360.00
),
(
  (SELECT id FROM exam_categories WHERE name = 'JEE Main'),
  'Physics Practice Set 1',
  'Focused practice on Mechanics and Thermodynamics',
  60,
  30,
  120.00
),
(
  (SELECT id FROM exam_categories WHERE name = 'NEET'),
  'NEET Mock Test 1',
  'Complete NEET practice test',
  180,
  180,
  720.00
)
ON CONFLICT DO NOTHING;

-- Add questions to mock tests
INSERT INTO mock_test_questions (mock_test_id, question_id, sequence_order, marks) 
SELECT 
  (SELECT id FROM mock_tests WHERE name = 'Physics Practice Set 1'),
  q.id,
  ROW_NUMBER() OVER (ORDER BY q.id),
  4.00
FROM questions q 
WHERE q.subject_id = (SELECT id FROM subjects WHERE name = 'Physics' AND exam_category_id = (SELECT id FROM exam_categories WHERE name = 'JEE Main'))
LIMIT 30
ON CONFLICT DO NOTHING;

-- Create admin user (password would be handled by authentication system)
INSERT INTO users (email, first_name, last_name, role, is_active) VALUES
('admin@examgoal.com', 'System', 'Administrator', 'super_admin', true),
('demo@examgoal.com', 'Demo', 'User', 'student', true)
ON CONFLICT (email) DO NOTHING;

COMMENT ON TABLE chapters IS 'Chapters within subjects for organized content structure';
COMMENT ON TABLE topics IS 'Topics within chapters for detailed content organization';
COMMENT ON TABLE mock_test_questions IS 'Questions included in specific mock tests';