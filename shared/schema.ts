import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Enums
export const userRoleEnum = pgEnum('user_role', ['student', 'admin', 'super_admin']);
export const questionTypeEnum = pgEnum('question_type', ['mcq', 'multi_select', 'numerical']);
export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'inactive', 'cancelled', 'expired']);
export const examTypeEnum = pgEnum('exam_type', ['jee_main', 'jee_advanced', 'neet', 'ssc_cgl', 'other', 'general']);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").default('student'),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  targetExam: examTypeEnum("target_exam"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subscription plans
export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  duration: integer("duration").notNull(), // in days
  features: jsonb("features"),
  stripePriceId: varchar("stripe_price_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User subscriptions
export const userSubscriptions = pgTable("user_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  planId: varchar("plan_id").references(() => subscriptionPlans.id),
  status: subscriptionStatusEnum("status").default('active'),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Exam categories
export const examCategories = pgTable("exam_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  examType: examTypeEnum("exam_type").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subjects
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  examCategoryId: varchar("exam_category_id").references(() => examCategories.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Chapters
export const chapters = pgTable("chapters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  subjectId: varchar("subject_id").references(() => subjects.id),
  orderIndex: integer("order_index").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Topics
export const topics = pgTable("topics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  chapterId: varchar("chapter_id").references(() => chapters.id),
  orderIndex: integer("order_index").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Questions
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  type: questionTypeEnum("type").default('mcq'),
  options: jsonb("options"), // Array of options for MCQ
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation"),
  difficulty: integer("difficulty").default(1), // 1-5 scale
  topicId: varchar("topic_id").references(() => topics.id),
  subjectId: varchar("subject_id").references(() => subjects.id),
  chapterId: varchar("chapter_id").references(() => chapters.id),
  examCategoryId: varchar("exam_category_id").references(() => examCategories.id),
  isPreviousYear: boolean("is_previous_year").default(false),
  year: integer("year"),
  createdBy: varchar("created_by").references(() => users.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Mock tests/quizzes
export const mockTests = pgTable("mock_tests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  examCategoryId: varchar("exam_category_id").references(() => examCategories.id),
  duration: integer("duration").notNull(), // in minutes
  totalQuestions: integer("total_questions").notNull(),
  totalMarks: integer("total_marks").notNull(),
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Test attempts
export const testAttempts = pgTable("test_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  mockTestId: varchar("mock_test_id").references(() => mockTests.id),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // actual time taken in minutes
  score: integer("score"),
  totalQuestions: integer("total_questions"),
  correctAnswers: integer("correct_answers"),
  incorrectAnswers: integer("incorrect_answers"),
  unanswered: integer("unanswered"),
  markedForReview: integer("marked_for_review"),
  isCompleted: boolean("is_completed").default(false),
  responses: jsonb("responses"), // User responses
  createdAt: timestamp("created_at").defaultNow(),
});

// User progress tracking
export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  subjectId: varchar("subject_id").references(() => subjects.id),
  chapterId: varchar("chapter_id").references(() => chapters.id),
  topicId: varchar("topic_id").references(() => topics.id),
  questionsAttempted: integer("questions_attempted").default(0),
  questionsCorrect: integer("questions_correct").default(0),
  timeSpent: integer("time_spent").default(0), // in minutes
  lastAccessed: timestamp("last_accessed").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bookmarked questions
export const bookmarkedQuestions = pgTable("bookmarked_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  questionId: varchar("question_id").references(() => questions.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Quiz sessions for timer engine
export const quizSessions = pgTable("quiz_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  mockTestId: varchar("mock_test_id").references(() => mockTests.id),
  title: varchar("title").notNull(),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in minutes
  status: varchar("status").default('active'), // active, paused, completed
  currentQuestionIndex: integer("current_question_index").default(0),
  totalQuestions: integer("total_questions"),
  timeRemaining: integer("time_remaining"), // in seconds
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Quiz answers for quiz sessions
export const quizAnswers = pgTable("quiz_answers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => quizSessions.id),
  questionId: varchar("question_id").references(() => questions.id),
  selectedAnswer: text("selected_answer"),
  isCorrect: boolean("is_correct"),
  timeSpent: integer("time_spent"), // in seconds
  isMarkedForReview: boolean("is_marked_for_review").default(false),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  subscriptions: many(userSubscriptions),
  testAttempts: many(testAttempts),
  progress: many(userProgress),
  bookmarks: many(bookmarkedQuestions),
  createdQuestions: many(questions),
  createdTests: many(mockTests),
}));

export const subscriptionPlansRelations = relations(subscriptionPlans, ({ many }) => ({
  userSubscriptions: many(userSubscriptions),
}));

export const userSubscriptionsRelations = relations(userSubscriptions, ({ one }) => ({
  user: one(users, {
    fields: [userSubscriptions.userId],
    references: [users.id],
  }),
  plan: one(subscriptionPlans, {
    fields: [userSubscriptions.planId],
    references: [subscriptionPlans.id],
  }),
}));

export const examCategoriesRelations = relations(examCategories, ({ many }) => ({
  subjects: many(subjects),
  questions: many(questions),
  mockTests: many(mockTests),
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  examCategory: one(examCategories, {
    fields: [subjects.examCategoryId],
    references: [examCategories.id],
  }),
  chapters: many(chapters),
  questions: many(questions),
  progress: many(userProgress),
}));

export const chaptersRelations = relations(chapters, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [chapters.subjectId],
    references: [subjects.id],
  }),
  topics: many(topics),
  questions: many(questions),
  progress: many(userProgress),
}));

export const topicsRelations = relations(topics, ({ one, many }) => ({
  chapter: one(chapters, {
    fields: [topics.chapterId],
    references: [chapters.id],
  }),
  questions: many(questions),
  progress: many(userProgress),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  topic: one(topics, {
    fields: [questions.topicId],
    references: [topics.id],
  }),
  subject: one(subjects, {
    fields: [questions.subjectId],
    references: [subjects.id],
  }),
  chapter: one(chapters, {
    fields: [questions.chapterId],
    references: [chapters.id],
  }),
  examCategory: one(examCategories, {
    fields: [questions.examCategoryId],
    references: [examCategories.id],
  }),
  createdBy: one(users, {
    fields: [questions.createdBy],
    references: [users.id],
  }),
  bookmarks: many(bookmarkedQuestions),
}));

export const mockTestsRelations = relations(mockTests, ({ one, many }) => ({
  examCategory: one(examCategories, {
    fields: [mockTests.examCategoryId],
    references: [examCategories.id],
  }),
  createdBy: one(users, {
    fields: [mockTests.createdBy],
    references: [users.id],
  }),
  attempts: many(testAttempts),
}));

export const testAttemptsRelations = relations(testAttempts, ({ one }) => ({
  user: one(users, {
    fields: [testAttempts.userId],
    references: [users.id],
  }),
  mockTest: one(mockTests, {
    fields: [testAttempts.mockTestId],
    references: [mockTests.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
  subject: one(subjects, {
    fields: [userProgress.subjectId],
    references: [subjects.id],
  }),
  chapter: one(chapters, {
    fields: [userProgress.chapterId],
    references: [chapters.id],
  }),
  topic: one(topics, {
    fields: [userProgress.topicId],
    references: [topics.id],
  }),
}));

export const bookmarkedQuestionsRelations = relations(bookmarkedQuestions, ({ one }) => ({
  user: one(users, {
    fields: [bookmarkedQuestions.userId],
    references: [users.id],
  }),
  question: one(questions, {
    fields: [bookmarkedQuestions.questionId],
    references: [questions.id],
  }),
}));

// Insert schemas
export const upsertUserSchema = createInsertSchema(users);
export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({ id: true, createdAt: true });
export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({ id: true, createdAt: true });
export const insertExamCategorySchema = createInsertSchema(examCategories).omit({ id: true, createdAt: true });
export const insertSubjectSchema = createInsertSchema(subjects).omit({ id: true, createdAt: true });
export const insertChapterSchema = createInsertSchema(chapters).omit({ id: true, createdAt: true });
export const insertTopicSchema = createInsertSchema(topics).omit({ id: true, createdAt: true });
export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMockTestSchema = createInsertSchema(mockTests).omit({ id: true, createdAt: true });
export const insertTestAttemptSchema = createInsertSchema(testAttempts).omit({ id: true, createdAt: true });
export const insertUserProgressSchema = createInsertSchema(userProgress).omit({ id: true, updatedAt: true });
export const insertBookmarkSchema = createInsertSchema(bookmarkedQuestions).omit({ id: true, createdAt: true });
export const insertQuizSessionSchema = createInsertSchema(quizSessions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertQuizAnswerSchema = createInsertSchema(quizAnswers).omit({ id: true, submittedAt: true });

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type ExamCategory = typeof examCategories.$inferSelect;
export type Subject = typeof subjects.$inferSelect;
export type Chapter = typeof chapters.$inferSelect;
export type Topic = typeof topics.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type MockTest = typeof mockTests.$inferSelect;
export type TestAttempt = typeof testAttempts.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type BookmarkedQuestion = typeof bookmarkedQuestions.$inferSelect;

export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type InsertUserSubscription = z.infer<typeof insertUserSubscriptionSchema>;
export type InsertExamCategory = z.infer<typeof insertExamCategorySchema>;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type InsertChapter = z.infer<typeof insertChapterSchema>;
export type InsertTopic = z.infer<typeof insertTopicSchema>;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type InsertMockTest = z.infer<typeof insertMockTestSchema>;
export type InsertTestAttempt = z.infer<typeof insertTestAttemptSchema>;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
export type QuizSession = typeof quizSessions.$inferSelect;
export type QuizAnswer = typeof quizAnswers.$inferSelect;
export type InsertQuizSession = z.infer<typeof insertQuizSessionSchema>;
export type InsertQuizAnswer = z.infer<typeof insertQuizAnswerSchema>;
