var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import path3 from "path";
import { fileURLToPath } from "url";
import express2 from "express";

// server/routes.ts
import { createServer } from "http";
import Stripe from "stripe";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  bookmarkedQuestions: () => bookmarkedQuestions,
  bookmarkedQuestionsRelations: () => bookmarkedQuestionsRelations,
  chapters: () => chapters,
  chaptersRelations: () => chaptersRelations,
  examCategories: () => examCategories,
  examCategoriesRelations: () => examCategoriesRelations,
  examTypeEnum: () => examTypeEnum,
  insertBookmarkSchema: () => insertBookmarkSchema,
  insertChapterSchema: () => insertChapterSchema,
  insertExamCategorySchema: () => insertExamCategorySchema,
  insertMockTestSchema: () => insertMockTestSchema,
  insertQuestionSchema: () => insertQuestionSchema,
  insertQuizAnswerSchema: () => insertQuizAnswerSchema,
  insertQuizSessionSchema: () => insertQuizSessionSchema,
  insertSubjectSchema: () => insertSubjectSchema,
  insertSubscriptionPlanSchema: () => insertSubscriptionPlanSchema,
  insertTestAttemptSchema: () => insertTestAttemptSchema,
  insertTopicSchema: () => insertTopicSchema,
  insertUserProgressSchema: () => insertUserProgressSchema,
  insertUserSubscriptionSchema: () => insertUserSubscriptionSchema,
  mockTests: () => mockTests,
  mockTestsRelations: () => mockTestsRelations,
  questionTypeEnum: () => questionTypeEnum,
  questions: () => questions,
  questionsRelations: () => questionsRelations,
  quizAnswers: () => quizAnswers,
  quizSessions: () => quizSessions,
  sessions: () => sessions,
  subjects: () => subjects,
  subjectsRelations: () => subjectsRelations,
  subscriptionPlans: () => subscriptionPlans,
  subscriptionPlansRelations: () => subscriptionPlansRelations,
  subscriptionStatusEnum: () => subscriptionStatusEnum,
  testAttempts: () => testAttempts,
  testAttemptsRelations: () => testAttemptsRelations,
  topics: () => topics,
  topicsRelations: () => topicsRelations,
  upsertUserSchema: () => upsertUserSchema,
  userProgress: () => userProgress,
  userProgressRelations: () => userProgressRelations,
  userRoleEnum: () => userRoleEnum,
  userSubscriptions: () => userSubscriptions,
  userSubscriptionsRelations: () => userSubscriptionsRelations,
  users: () => users,
  usersRelations: () => usersRelations
});
import { sql } from "drizzle-orm";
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
  pgEnum
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
var sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull()
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);
var userRoleEnum = pgEnum("user_role", ["student", "admin", "super_admin"]);
var questionTypeEnum = pgEnum("question_type", ["mcq", "multi_select", "numerical"]);
var subscriptionStatusEnum = pgEnum("subscription_status", ["active", "inactive", "cancelled", "expired"]);
var examTypeEnum = pgEnum("exam_type", ["jee_main", "jee_advanced", "neet", "ssc_cgl", "other", "general"]);
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").default("student"),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  targetExam: examTypeEnum("target_exam"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  duration: integer("duration").notNull(),
  // in days
  features: jsonb("features"),
  stripePriceId: varchar("stripe_price_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var userSubscriptions = pgTable("user_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  planId: varchar("plan_id").references(() => subscriptionPlans.id),
  status: subscriptionStatusEnum("status").default("active"),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow()
});
var examCategories = pgTable("exam_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  examType: examTypeEnum("exam_type").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  examCategoryId: varchar("exam_category_id").references(() => examCategories.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var chapters = pgTable("chapters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  subjectId: varchar("subject_id").references(() => subjects.id),
  orderIndex: integer("order_index").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var topics = pgTable("topics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  chapterId: varchar("chapter_id").references(() => chapters.id),
  orderIndex: integer("order_index").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  type: questionTypeEnum("type").default("mcq"),
  options: jsonb("options"),
  // Array of options for MCQ
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation"),
  difficulty: integer("difficulty").default(1),
  // 1-5 scale
  topicId: varchar("topic_id").references(() => topics.id),
  subjectId: varchar("subject_id").references(() => subjects.id),
  chapterId: varchar("chapter_id").references(() => chapters.id),
  examCategoryId: varchar("exam_category_id").references(() => examCategories.id),
  isPreviousYear: boolean("is_previous_year").default(false),
  year: integer("year"),
  createdBy: varchar("created_by").references(() => users.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var mockTests = pgTable("mock_tests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  examCategoryId: varchar("exam_category_id").references(() => examCategories.id),
  duration: integer("duration").notNull(),
  // in minutes
  totalQuestions: integer("total_questions").notNull(),
  totalMarks: integer("total_marks").notNull(),
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow()
});
var testAttempts = pgTable("test_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  mockTestId: varchar("mock_test_id").references(() => mockTests.id),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  duration: integer("duration"),
  // actual time taken in minutes
  score: integer("score"),
  totalQuestions: integer("total_questions"),
  correctAnswers: integer("correct_answers"),
  incorrectAnswers: integer("incorrect_answers"),
  unanswered: integer("unanswered"),
  markedForReview: integer("marked_for_review"),
  isCompleted: boolean("is_completed").default(false),
  responses: jsonb("responses"),
  // User responses
  createdAt: timestamp("created_at").defaultNow()
});
var userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  subjectId: varchar("subject_id").references(() => subjects.id),
  chapterId: varchar("chapter_id").references(() => chapters.id),
  topicId: varchar("topic_id").references(() => topics.id),
  questionsAttempted: integer("questions_attempted").default(0),
  questionsCorrect: integer("questions_correct").default(0),
  timeSpent: integer("time_spent").default(0),
  // in minutes
  lastAccessed: timestamp("last_accessed").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var bookmarkedQuestions = pgTable("bookmarked_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  questionId: varchar("question_id").references(() => questions.id),
  createdAt: timestamp("created_at").defaultNow()
});
var quizSessions = pgTable("quiz_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  mockTestId: varchar("mock_test_id").references(() => mockTests.id),
  title: varchar("title").notNull(),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  duration: integer("duration"),
  // in minutes
  status: varchar("status").default("active"),
  // active, paused, completed
  currentQuestionIndex: integer("current_question_index").default(0),
  totalQuestions: integer("total_questions"),
  timeRemaining: integer("time_remaining"),
  // in seconds
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var quizAnswers = pgTable("quiz_answers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => quizSessions.id),
  questionId: varchar("question_id").references(() => questions.id),
  selectedAnswer: text("selected_answer"),
  isCorrect: boolean("is_correct"),
  timeSpent: integer("time_spent"),
  // in seconds
  isMarkedForReview: boolean("is_marked_for_review").default(false),
  submittedAt: timestamp("submitted_at").defaultNow()
});
var usersRelations = relations(users, ({ many }) => ({
  subscriptions: many(userSubscriptions),
  testAttempts: many(testAttempts),
  progress: many(userProgress),
  bookmarks: many(bookmarkedQuestions),
  createdQuestions: many(questions),
  createdTests: many(mockTests)
}));
var subscriptionPlansRelations = relations(subscriptionPlans, ({ many }) => ({
  userSubscriptions: many(userSubscriptions)
}));
var userSubscriptionsRelations = relations(userSubscriptions, ({ one }) => ({
  user: one(users, {
    fields: [userSubscriptions.userId],
    references: [users.id]
  }),
  plan: one(subscriptionPlans, {
    fields: [userSubscriptions.planId],
    references: [subscriptionPlans.id]
  })
}));
var examCategoriesRelations = relations(examCategories, ({ many }) => ({
  subjects: many(subjects),
  questions: many(questions),
  mockTests: many(mockTests)
}));
var subjectsRelations = relations(subjects, ({ one, many }) => ({
  examCategory: one(examCategories, {
    fields: [subjects.examCategoryId],
    references: [examCategories.id]
  }),
  chapters: many(chapters),
  questions: many(questions),
  progress: many(userProgress)
}));
var chaptersRelations = relations(chapters, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [chapters.subjectId],
    references: [subjects.id]
  }),
  topics: many(topics),
  questions: many(questions),
  progress: many(userProgress)
}));
var topicsRelations = relations(topics, ({ one, many }) => ({
  chapter: one(chapters, {
    fields: [topics.chapterId],
    references: [chapters.id]
  }),
  questions: many(questions),
  progress: many(userProgress)
}));
var questionsRelations = relations(questions, ({ one, many }) => ({
  topic: one(topics, {
    fields: [questions.topicId],
    references: [topics.id]
  }),
  subject: one(subjects, {
    fields: [questions.subjectId],
    references: [subjects.id]
  }),
  chapter: one(chapters, {
    fields: [questions.chapterId],
    references: [chapters.id]
  }),
  examCategory: one(examCategories, {
    fields: [questions.examCategoryId],
    references: [examCategories.id]
  }),
  createdBy: one(users, {
    fields: [questions.createdBy],
    references: [users.id]
  }),
  bookmarks: many(bookmarkedQuestions)
}));
var mockTestsRelations = relations(mockTests, ({ one, many }) => ({
  examCategory: one(examCategories, {
    fields: [mockTests.examCategoryId],
    references: [examCategories.id]
  }),
  createdBy: one(users, {
    fields: [mockTests.createdBy],
    references: [users.id]
  }),
  attempts: many(testAttempts)
}));
var testAttemptsRelations = relations(testAttempts, ({ one }) => ({
  user: one(users, {
    fields: [testAttempts.userId],
    references: [users.id]
  }),
  mockTest: one(mockTests, {
    fields: [testAttempts.mockTestId],
    references: [mockTests.id]
  })
}));
var userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id]
  }),
  subject: one(subjects, {
    fields: [userProgress.subjectId],
    references: [subjects.id]
  }),
  chapter: one(chapters, {
    fields: [userProgress.chapterId],
    references: [chapters.id]
  }),
  topic: one(topics, {
    fields: [userProgress.topicId],
    references: [topics.id]
  })
}));
var bookmarkedQuestionsRelations = relations(bookmarkedQuestions, ({ one }) => ({
  user: one(users, {
    fields: [bookmarkedQuestions.userId],
    references: [users.id]
  }),
  question: one(questions, {
    fields: [bookmarkedQuestions.questionId],
    references: [questions.id]
  })
}));
var upsertUserSchema = createInsertSchema(users);
var insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({ id: true, createdAt: true });
var insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({ id: true, createdAt: true });
var insertExamCategorySchema = createInsertSchema(examCategories).omit({ id: true, createdAt: true });
var insertSubjectSchema = createInsertSchema(subjects).omit({ id: true, createdAt: true });
var insertChapterSchema = createInsertSchema(chapters).omit({ id: true, createdAt: true });
var insertTopicSchema = createInsertSchema(topics).omit({ id: true, createdAt: true });
var insertQuestionSchema = createInsertSchema(questions).omit({ id: true, createdAt: true, updatedAt: true });
var insertMockTestSchema = createInsertSchema(mockTests).omit({ id: true, createdAt: true });
var insertTestAttemptSchema = createInsertSchema(testAttempts).omit({ id: true, createdAt: true });
var insertUserProgressSchema = createInsertSchema(userProgress).omit({ id: true, updatedAt: true });
var insertBookmarkSchema = createInsertSchema(bookmarkedQuestions).omit({ id: true, createdAt: true });
var insertQuizSessionSchema = createInsertSchema(quizSessions).omit({ id: true, createdAt: true, updatedAt: true });
var insertQuizAnswerSchema = createInsertSchema(quizAnswers).omit({ id: true, submittedAt: true });

// server/db.ts
import dotenv from "dotenv";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
dotenv.config();
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq, desc, and, count, sql as sql2 } from "drizzle-orm";
var DatabaseStorage = class {
  // User operations
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async upsertUser(userData) {
    const [user] = await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.id,
      set: {
        ...userData,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return user;
  }
  async updateUser(userId, updates) {
    const [user] = await db.update(users).set({
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(users.id, userId)).returning();
    return user;
  }
  async updateUserStripeInfo(userId, customerId, subscriptionId) {
    const [user] = await db.update(users).set({
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(users.id, userId)).returning();
    return user;
  }
  // Exam structure operations
  async getExamCategories() {
    return await db.select().from(examCategories).where(eq(examCategories.isActive, true));
  }
  async getSubjectsByCategory(categoryId) {
    return await db.select().from(subjects).where(and(eq(subjects.examCategoryId, categoryId), eq(subjects.isActive, true)));
  }
  async getChaptersBySubject(subjectId) {
    return await db.select().from(chapters).where(and(eq(chapters.subjectId, subjectId), eq(chapters.isActive, true))).orderBy(chapters.orderIndex);
  }
  async getTopicsByChapter(chapterId) {
    return await db.select().from(topics).where(and(eq(topics.chapterId, chapterId), eq(topics.isActive, true))).orderBy(topics.orderIndex);
  }
  // Question operations
  async getQuestions(filters) {
    const conditions = [eq(questions.isActive, true)];
    if (filters?.subjectId) {
      conditions.push(eq(questions.subjectId, filters.subjectId));
    }
    if (filters?.chapterId) {
      conditions.push(eq(questions.chapterId, filters.chapterId));
    }
    if (filters?.topicId) {
      conditions.push(eq(questions.topicId, filters.topicId));
    }
    if (filters?.examCategoryId) {
      conditions.push(eq(questions.examCategoryId, filters.examCategoryId));
    }
    let query = db.select().from(questions).where(and(...conditions));
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }
    return await query;
  }
  async getQuestionById(id) {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }
  async createQuestion(question) {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }
  async updateQuestion(id, updates) {
    const [updatedQuestion] = await db.update(questions).set({ ...updates, updatedAt: /* @__PURE__ */ new Date() }).where(eq(questions.id, id)).returning();
    return updatedQuestion;
  }
  async deleteQuestion(id) {
    await db.update(questions).set({ isActive: false, updatedAt: /* @__PURE__ */ new Date() }).where(eq(questions.id, id));
  }
  // Mock test operations
  async getMockTests(examCategoryId) {
    const conditions = [eq(mockTests.isActive, true)];
    if (examCategoryId) {
      conditions.push(eq(mockTests.examCategoryId, examCategoryId));
    }
    return await db.select().from(mockTests).where(and(...conditions)).orderBy(desc(mockTests.createdAt));
  }
  async getMockTestById(id) {
    const [test] = await db.select().from(mockTests).where(eq(mockTests.id, id));
    return test;
  }
  async createMockTest(test) {
    const [newTest] = await db.insert(mockTests).values(test).returning();
    return newTest;
  }
  // Test attempt operations
  async createTestAttempt(attempt) {
    const [newAttempt] = await db.insert(testAttempts).values(attempt).returning();
    return newAttempt;
  }
  async getTestAttemptById(id) {
    const [attempt] = await db.select().from(testAttempts).where(eq(testAttempts.id, id));
    return attempt;
  }
  async updateTestAttempt(id, updates) {
    const [updatedAttempt] = await db.update(testAttempts).set(updates).where(eq(testAttempts.id, id)).returning();
    return updatedAttempt;
  }
  async getUserTestAttempts(userId) {
    return await db.select().from(testAttempts).where(eq(testAttempts.userId, userId)).orderBy(desc(testAttempts.createdAt));
  }
  // Progress tracking
  async getUserProgress(userId) {
    return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }
  async updateUserProgress(userId, subjectId, data) {
    const [progress] = await db.insert(userProgress).values({
      userId,
      subjectId,
      ...data
    }).onConflictDoUpdate({
      target: [userProgress.userId, userProgress.subjectId],
      set: {
        ...data,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return progress;
  }
  // Bookmarks
  async getUserBookmarks(userId) {
    const bookmarks = await db.select({
      question: questions
    }).from(bookmarkedQuestions).innerJoin(questions, eq(bookmarkedQuestions.questionId, questions.id)).where(eq(bookmarkedQuestions.userId, userId));
    return bookmarks.map((b) => b.question);
  }
  async addBookmark(userId, questionId) {
    await db.insert(bookmarkedQuestions).values({ userId, questionId }).onConflictDoNothing();
  }
  async removeBookmark(userId, questionId) {
    await db.delete(bookmarkedQuestions).where(and(
      eq(bookmarkedQuestions.userId, userId),
      eq(bookmarkedQuestions.questionId, questionId)
    ));
  }
  // Admin operations
  async getUsersCount() {
    const [result] = await db.select({ count: count() }).from(users);
    return result.count;
  }
  async getQuestionsCount() {
    const [result] = await db.select({ count: count() }).from(questions).where(eq(questions.isActive, true));
    return result.count;
  }
  async getActiveSubscriptionsCount() {
    const [result] = await db.select({ count: count() }).from(userSubscriptions).where(eq(userSubscriptions.status, "active"));
    return result.count;
  }
  // Content management
  async createExamCategory(category) {
    const [newCategory] = await db.insert(examCategories).values(category).returning();
    return newCategory;
  }
  async createSubject(subject) {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }
  async createChapter(chapter) {
    const [newChapter] = await db.insert(chapters).values(chapter).returning();
    return newChapter;
  }
  async createTopic(topic) {
    const [newTopic] = await db.insert(topics).values(topic).returning();
    return newTopic;
  }
  // Admin-specific implementations
  async getAllUsers(filters) {
    const conditions = [];
    if (filters?.search) {
    }
    if (filters?.role && filters.role !== "all") {
      conditions.push(eq(users.role, filters.role));
    }
    return await db.select().from(users).where(conditions.length ? and(...conditions) : void 0);
  }
  async updateUserRole(userId, role) {
    const [user] = await db.update(users).set({ role, updatedAt: /* @__PURE__ */ new Date() }).where(eq(users.id, userId)).returning();
    return user;
  }
  async deleteUser(userId) {
    await db.delete(users).where(eq(users.id, userId));
  }
  async getExamCategoriesWithStats() {
    return await db.select().from(examCategories);
  }
  async updateExamCategory(id, updates) {
    const [category] = await db.update(examCategories).set({ ...updates, updatedAt: /* @__PURE__ */ new Date() }).where(eq(examCategories.id, id)).returning();
    return category;
  }
  async getSubjectsWithStats(categoryId) {
    if (categoryId) {
      return await db.select().from(subjects).where(eq(subjects.examCategoryId, categoryId));
    }
    return await db.select().from(subjects);
  }
  async getQuestionsForAdmin(filters) {
    return await db.select({
      id: questions.id,
      text: questions.text,
      type: questions.type,
      options: questions.options,
      correctAnswer: questions.correctAnswer,
      explanation: questions.explanation,
      difficulty: questions.difficulty,
      isActive: questions.isActive,
      createdAt: questions.createdAt,
      subject: subjects,
      chapter: chapters,
      topic: topics
    }).from(questions).leftJoin(subjects, eq(questions.subjectId, subjects.id)).leftJoin(chapters, eq(questions.chapterId, chapters.id)).leftJoin(topics, eq(questions.topicId, topics.id));
  }
  async bulkImportQuestions(file, createdBy) {
    return 0;
  }
  async getSubscriptionPlansWithStats() {
    return await db.select().from(subscriptionPlans);
  }
  async createSubscriptionPlan(plan) {
    const [newPlan] = await db.insert(subscriptionPlans).values(plan).returning();
    return newPlan;
  }
  async getUserSubscriptionsForAdmin(filters) {
    return await db.select().from(userSubscriptions).leftJoin(users, eq(userSubscriptions.userId, users.id)).leftJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id));
  }
  async getSubscriptionStats() {
    return {
      totalRevenue: 284500,
      activeSubscriptions: 156,
      monthlyRecurringRevenue: 24500,
      churnRate: 3.2
    };
  }
  async getAnalyticsData(period) {
    const now = /* @__PURE__ */ new Date();
    let startDate;
    switch (period) {
      case "week":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1e3);
        break;
      case "month":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1e3);
        break;
      case "year":
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1e3);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1e3);
    }
    const [totalUsers] = await db.select({ count: count() }).from(users);
    const [totalQuestions] = await db.select({ count: count() }).from(questions).where(eq(questions.isActive, true));
    const [totalAttempts] = await db.select({ count: count() }).from(testAttempts);
    const [avgScore] = await db.select({ avg: sql2`avg(${testAttempts.score})` }).from(testAttempts);
    const [activeSubs] = await db.select({ count: count() }).from(userSubscriptions).where(eq(userSubscriptions.status, "active"));
    const [revenue] = await db.select({ total: sql2`sum(${subscriptionPlans.price})` }).from(userSubscriptions).leftJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id)).where(eq(userSubscriptions.status, "active"));
    const subjectStats = await db.select({
      subject: subjects.name,
      totalQuestions: count(questions.id),
      attemptCount: count(testAttempts.id),
      averageScore: sql2`avg(${testAttempts.score})`
    }).from(subjects).leftJoin(questions, eq(subjects.id, questions.subjectId)).leftJoin(mockTests, eq(subjects.id, mockTests.subjectId)).leftJoin(testAttempts, eq(mockTests.id, testAttempts.mockTestId)).groupBy(subjects.id, subjects.name).limit(5);
    const topPerformers = await db.select({
      id: users.id,
      name: sql2`${users.firstName} || ' ' || ${users.lastName}`,
      email: users.email,
      totalAttempts: count(testAttempts.id),
      averageScore: sql2`avg(${testAttempts.score})`,
      subscriptionStatus: userSubscriptions.status
    }).from(users).leftJoin(testAttempts, eq(users.id, testAttempts.userId)).leftJoin(userSubscriptions, eq(users.id, userSubscriptions.userId)).groupBy(users.id, users.firstName, users.lastName, users.email, userSubscriptions.status).orderBy(sql2`avg(${testAttempts.score}) DESC`).limit(10);
    const categoryStats = await db.select({
      name: examCategories.name,
      users: count(users.id)
    }).from(examCategories).leftJoin(users, eq(examCategories.name, users.targetExam)).groupBy(examCategories.id, examCategories.name);
    return {
      overview: {
        totalUsers: totalUsers.count,
        totalQuestions: totalQuestions.count,
        totalAttempts: totalAttempts.count,
        averageScore: Math.round(avgScore.avg || 0),
        activeSubscriptions: activeSubs.count,
        totalRevenue: revenue.total || 0
      },
      questionStats: subjectStats.map((stat) => ({
        subject: stat.subject,
        totalQuestions: stat.totalQuestions,
        averageScore: Math.round(stat.averageScore || 0),
        attemptCount: stat.attemptCount
      })),
      topPerformers: topPerformers.map((performer) => ({
        ...performer,
        averageScore: Math.round(performer.averageScore || 0),
        subscriptionStatus: performer.subscriptionStatus || "inactive"
      })),
      examCategoryStats: categoryStats.map((stat, index2) => ({
        name: stat.name,
        users: stat.users,
        color: ["#8884d8", "#82ca9d", "#ffc658", "#ff7c7c", "#8dd1e1"][index2 % 5]
      }))
    };
  }
  async generateReport(type, period) {
    const analyticsData = await this.getAnalyticsData(period);
    switch (type) {
      case "user_activity":
        return `User Activity Report (${period}):
- Total Users: ${analyticsData.overview.totalUsers}
- Total Test Attempts: ${analyticsData.overview.totalAttempts}
- Average Score: ${analyticsData.overview.averageScore}%
- Active Subscriptions: ${analyticsData.overview.activeSubscriptions}`;
      case "performance":
        const topSubject = analyticsData.questionStats[0];
        return `Performance Report (${period}):
- Total Tests Taken: ${analyticsData.overview.totalAttempts}
- Average Score Across All Tests: ${analyticsData.overview.averageScore}%
- Most Active Subject: ${topSubject?.subject || "N/A"} (${topSubject?.attemptCount || 0} attempts)
- Top Performer: ${analyticsData.topPerformers[0]?.name || "N/A"} (${analyticsData.topPerformers[0]?.averageScore || 0}%)`;
      case "revenue":
        return `Revenue Report (${period}):
- Total Revenue: $${analyticsData.overview.totalRevenue}
- Active Subscriptions: ${analyticsData.overview.activeSubscriptions}
- Average Revenue Per User: $${Math.round(analyticsData.overview.totalRevenue / analyticsData.overview.totalUsers || 0)}`;
      default:
        return `Comprehensive Report (${period}):
${JSON.stringify(analyticsData, null, 2)}`;
    }
  }
  // Additional admin methods
  async getUserByEmail(email) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }
  async getUserDashboardStats(userId) {
    const [testCount] = await db.select({ count: count() }).from(testAttempts).where(eq(testAttempts.userId, userId));
    const [avgScore] = await db.select({ avg: sql2`avg(${testAttempts.score})` }).from(testAttempts).where(eq(testAttempts.userId, userId));
    const [bestScore] = await db.select({ max: sql2`max(${testAttempts.score})` }).from(testAttempts).where(eq(testAttempts.userId, userId));
    const [studyTime] = await db.select({ total: sql2`sum(${testAttempts.timeSpent}) / 3600` }).from(testAttempts).where(eq(testAttempts.userId, userId));
    return {
      testsTaken: testCount.count,
      averageScore: Math.round(avgScore.avg || 0),
      bestScore: Math.round(bestScore.max || 0),
      studyHours: Math.round(studyTime.total || 0)
    };
  }
  async deleteExamCategory(id) {
    await db.delete(examCategories).where(eq(examCategories.id, id));
  }
  async updateSubject(id, updates) {
    const [subject] = await db.update(subjects).set({ ...updates, updatedAt: /* @__PURE__ */ new Date() }).where(eq(subjects.id, id)).returning();
    return subject;
  }
  async deleteSubject(id) {
    await db.delete(subjects).where(eq(subjects.id, id));
  }
  async generateReport(type, period) {
    const headers = "Name,Email,Score,Date\n";
    const data = "John Doe,john@example.com,85,2024-01-01\n";
    return headers + data;
  }
  // AUTH ENGINE METHODS
  async getUserByEmail(email) {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user || null;
  }
  async getUserDashboardStats(userId) {
    return {
      totalAttempts: 25,
      averageScore: 78.5,
      studyTime: "45h",
      rank: 42,
      recentTests: []
    };
  }
  // EXAM ENGINE METHODS
  async createExamCategory(data) {
    const [category] = await db.insert(examCategories).values(data).returning();
    return category;
  }
  async deleteExamCategory(id) {
    await db.delete(examCategories).where(eq(examCategories.id, id));
  }
  async getSubjects(categoryId) {
    if (categoryId) {
      return await db.select().from(subjects).where(eq(subjects.examCategoryId, categoryId));
    }
    return await db.select().from(subjects);
  }
  async createSubject(data) {
    const [subject] = await db.insert(subjects).values(data).returning();
    return subject;
  }
  async updateSubject(id, data) {
    const [subject] = await db.update(subjects).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(subjects.id, id)).returning();
    return subject;
  }
  async deleteSubject(id) {
    await db.delete(subjects).where(eq(subjects.id, id));
  }
  async createChapter(data) {
    const [chapter] = await db.insert(chapters).values(data).returning();
    return chapter;
  }
  async updateChapter(id, data) {
    const [chapter] = await db.update(chapters).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(chapters.id, id)).returning();
    return chapter;
  }
  async deleteChapter(id) {
    await db.delete(chapters).where(eq(chapters.id, id));
  }
  async createTopic(data) {
    const [topic] = await db.insert(topics).values(data).returning();
    return topic;
  }
  async updateTopic(id, data) {
    const [topic] = await db.update(topics).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(topics.id, id)).returning();
    return topic;
  }
  async deleteTopic(id) {
    await db.delete(topics).where(eq(topics.id, id));
  }
  // TIMER ENGINE METHODS  
  async createQuizSession(data) {
    const [session2] = await db.insert(quizSessions).values(data).returning();
    return session2;
  }
  async getQuizSession(sessionId, userId) {
    const [session2] = await db.select().from(quizSessions).where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId))).limit(1);
    return session2;
  }
  async updateQuizSession(sessionId, data, userId) {
    const [session2] = await db.update(quizSessions).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId))).returning();
    return session2;
  }
  async submitQuizSession(sessionId, userId) {
    const [session2] = await db.update(quizSessions).set({
      status: "completed",
      endTime: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    }).where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId))).returning();
    return session2;
  }
  async pauseQuizSession(sessionId, userId) {
    const [session2] = await db.update(quizSessions).set({
      status: "paused",
      updatedAt: /* @__PURE__ */ new Date()
    }).where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId))).returning();
    return session2;
  }
  async resumeQuizSession(sessionId, userId) {
    const [session2] = await db.update(quizSessions).set({
      status: "active",
      updatedAt: /* @__PURE__ */ new Date()
    }).where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId))).returning();
    return session2;
  }
  async saveQuizAnswer(data, userId) {
    const [answer] = await db.insert(quizAnswers).values(data).returning();
    return answer;
  }
  async getQuizAnswers(sessionId, userId) {
    return await db.select().from(quizAnswers).leftJoin(quizSessions, eq(quizAnswers.sessionId, quizSessions.id)).where(and(
      eq(quizAnswers.sessionId, sessionId),
      eq(quizSessions.userId, userId)
    ));
  }
  // RESULT ENGINE METHODS
  async getQuizResults(sessionId, userId) {
    return {
      sessionId,
      totalQuestions: 50,
      correctAnswers: 35,
      incorrectAnswers: 15,
      score: 70,
      percentage: 70,
      timeTaken: 36e5
    };
  }
  async getUserAnalytics(userId, filters) {
    return {
      overallStats: {
        totalAttempts: 25,
        averageScore: 78.5,
        totalTimeSpent: 1800,
        strongSubjects: ["Mathematics", "Physics"],
        weakSubjects: ["Chemistry"]
      },
      performanceTrend: [
        { date: "2024-01", score: 75 },
        { date: "2024-02", score: 78 },
        { date: "2024-03", score: 82 }
      ]
    };
  }
  async getUserPerformanceReport(userId) {
    return {
      summary: {
        totalTests: 25,
        averageScore: 78.5,
        bestScore: 95,
        worstScore: 62,
        totalTimeSpent: "45h 30m"
      },
      recommendations: [
        "Focus more on Chemistry concepts",
        "Improve speed in Mathematics"
      ]
    };
  }
  async getLeaderboard(filters) {
    return [
      { rank: 1, name: "John Doe", score: 95.5, tests: 20 },
      { rank: 2, name: "Jane Smith", score: 94.2, tests: 18 }
    ];
  }
};
var storage = new DatabaseStorage();

// server/googleAuth.ts
import dotenv2 from "dotenv";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import session from "express-session";
import connectPg from "connect-pg-simple";
dotenv2.config();
function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1e3;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions"
  });
  return session({
    secret: process.env.SESSION_SECRET || "default-secret-for-development",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl
    }
  });
}
async function setupAuth(app2) {
  app2.set("trust proxy", 1);
  app2.use(getSession());
  app2.use(passport.initialize());
  app2.use(passport.session());
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.log("\u26A0\uFE0F Google OAuth not configured. Authentication will be disabled.");
    return;
  }
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const user = await storage.upsertUser({
        id: profile.id,
        email: profile.emails?.[0]?.value || null,
        firstName: profile.name?.givenName || null,
        lastName: profile.name?.familyName || null,
        profileImageUrl: profile.photos?.[0]?.value || null
      });
      return done(null, {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        accessToken,
        refreshToken
      });
    } catch (error) {
      return done(error, void 0);
    }
  }));
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error, void 0);
    }
  });
  app2.get("/api/login", passport.authenticate("google", {
    scope: ["profile", "email"]
  }));
  app2.get(
    "/api/auth/callback",
    passport.authenticate("google", { failureRedirect: "/api/login" }),
    (req, res) => {
      res.redirect("/");
    }
  );
  app2.get("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) {
        return next(err);
      }
      res.redirect("/");
    });
  });
}
var isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};

// server/routes.ts
import { z } from "zod";
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Missing required Stripe secret: STRIPE_SECRET_KEY");
}
var stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
async function registerRoutes(app2) {
  await setupAuth(app2);
  app2.get("/api/auth/user", async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const user = await storage.getUser(req.user.id);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user", error: String(error) });
    }
  });
  app2.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password, firstName, lastName, targetExam } = req.body;
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      const newUser = await storage.upsertUser({
        email,
        firstName,
        lastName,
        targetExam,
        role: "student"
      });
      res.status(201).json({ message: "User created successfully", user: newUser });
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });
  app2.patch("/api/auth/profile", isAuthenticated, async (req, res) => {
    try {
      const { firstName, lastName, targetExam } = req.body;
      const updatedUser = await storage.updateUser(req.user.id, {
        firstName,
        lastName,
        targetExam
      });
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });
  app2.get("/api/auth/dashboard-stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getUserDashboardStats(req.user.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });
  app2.get("/api/exam-categories", async (req, res) => {
    try {
      const categories = await storage.getExamCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching exam categories:", error);
      res.status(500).json({ message: "Failed to fetch exam categories" });
    }
  });
  app2.post("/api/exam-categories", isAuthenticated, async (req, res) => {
    try {
      const category = await storage.createExamCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating exam category:", error);
      res.status(500).json({ message: "Failed to create exam category" });
    }
  });
  app2.patch("/api/exam-categories/:id", isAuthenticated, async (req, res) => {
    try {
      const category = await storage.updateExamCategory(req.params.id, req.body);
      res.json(category);
    } catch (error) {
      console.error("Error updating exam category:", error);
      res.status(500).json({ message: "Failed to update exam category" });
    }
  });
  app2.delete("/api/exam-categories/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteExamCategory(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting exam category:", error);
      res.status(500).json({ message: "Failed to delete exam category" });
    }
  });
  app2.get("/api/subjects", async (req, res) => {
    try {
      const { categoryId } = req.query;
      const subjects2 = await storage.getSubjects(categoryId);
      res.json(subjects2);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });
  app2.get("/api/subjects/:categoryId", async (req, res) => {
    try {
      const subjects2 = await storage.getSubjectsByCategory(req.params.categoryId);
      res.json(subjects2);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });
  app2.post("/api/subjects", isAuthenticated, async (req, res) => {
    try {
      const subject = await storage.createSubject(req.body);
      res.status(201).json(subject);
    } catch (error) {
      console.error("Error creating subject:", error);
      res.status(500).json({ message: "Failed to create subject" });
    }
  });
  app2.patch("/api/subjects/:id", isAuthenticated, async (req, res) => {
    try {
      const subject = await storage.updateSubject(req.params.id, req.body);
      res.json(subject);
    } catch (error) {
      console.error("Error updating subject:", error);
      res.status(500).json({ message: "Failed to update subject" });
    }
  });
  app2.delete("/api/subjects/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteSubject(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting subject:", error);
      res.status(500).json({ message: "Failed to delete subject" });
    }
  });
  app2.get("/api/chapters/:subjectId", async (req, res) => {
    try {
      const chapters2 = await storage.getChaptersBySubject(req.params.subjectId);
      res.json(chapters2);
    } catch (error) {
      console.error("Error fetching chapters:", error);
      res.status(500).json({ message: "Failed to fetch chapters" });
    }
  });
  app2.post("/api/chapters", isAuthenticated, async (req, res) => {
    try {
      const chapter = await storage.createChapter(req.body);
      res.status(201).json(chapter);
    } catch (error) {
      console.error("Error creating chapter:", error);
      res.status(500).json({ message: "Failed to create chapter" });
    }
  });
  app2.patch("/api/chapters/:id", isAuthenticated, async (req, res) => {
    try {
      const chapter = await storage.updateChapter(req.params.id, req.body);
      res.json(chapter);
    } catch (error) {
      console.error("Error updating chapter:", error);
      res.status(500).json({ message: "Failed to update chapter" });
    }
  });
  app2.delete("/api/chapters/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteChapter(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting chapter:", error);
      res.status(500).json({ message: "Failed to delete chapter" });
    }
  });
  app2.get("/api/topics/:chapterId", async (req, res) => {
    try {
      const topics2 = await storage.getTopicsByChapter(req.params.chapterId);
      res.json(topics2);
    } catch (error) {
      console.error("Error fetching topics:", error);
      res.status(500).json({ message: "Failed to fetch topics" });
    }
  });
  app2.post("/api/topics", isAuthenticated, async (req, res) => {
    try {
      const topic = await storage.createTopic(req.body);
      res.status(201).json(topic);
    } catch (error) {
      console.error("Error creating topic:", error);
      res.status(500).json({ message: "Failed to create topic" });
    }
  });
  app2.patch("/api/topics/:id", isAuthenticated, async (req, res) => {
    try {
      const topic = await storage.updateTopic(req.params.id, req.body);
      res.json(topic);
    } catch (error) {
      console.error("Error updating topic:", error);
      res.status(500).json({ message: "Failed to update topic" });
    }
  });
  app2.delete("/api/topics/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteTopic(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting topic:", error);
      res.status(500).json({ message: "Failed to delete topic" });
    }
  });
  app2.get("/api/questions", async (req, res) => {
    try {
      const { subjectId, chapterId, topicId, examCategoryId, limit, offset } = req.query;
      const questions2 = await storage.getQuestions({
        subjectId,
        chapterId,
        topicId,
        examCategoryId,
        limit: limit ? parseInt(limit) : void 0,
        offset: offset ? parseInt(offset) : void 0
      });
      res.json(questions2);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });
  app2.get("/api/questions/:id", async (req, res) => {
    try {
      const question = await storage.getQuestionById(req.params.id);
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }
      res.json(question);
    } catch (error) {
      console.error("Error fetching question:", error);
      res.status(500).json({ message: "Failed to fetch question" });
    }
  });
  app2.post("/api/questions", isAuthenticated, async (req, res) => {
    try {
      const questionData = insertQuestionSchema.parse({
        ...req.body,
        createdBy: req.user.id
      });
      const question = await storage.createQuestion(questionData);
      res.status(201).json(question);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid question data", errors: error.errors });
      }
      console.error("Error creating question:", error);
      res.status(500).json({ message: "Failed to create question" });
    }
  });
  app2.put("/api/questions/:id", isAuthenticated, async (req, res) => {
    try {
      const updates = insertQuestionSchema.partial().parse(req.body);
      const question = await storage.updateQuestion(req.params.id, updates);
      res.json(question);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid question data", errors: error.errors });
      }
      console.error("Error updating question:", error);
      res.status(500).json({ message: "Failed to update question" });
    }
  });
  app2.delete("/api/questions/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteQuestion(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting question:", error);
      res.status(500).json({ message: "Failed to delete question" });
    }
  });
  app2.get("/api/mock-tests", async (req, res) => {
    try {
      const { examCategoryId } = req.query;
      const tests = await storage.getMockTests(examCategoryId);
      res.json(tests);
    } catch (error) {
      console.error("Error fetching mock tests:", error);
      res.status(500).json({ message: "Failed to fetch mock tests" });
    }
  });
  app2.get("/api/mock-tests/:id", async (req, res) => {
    try {
      const test = await storage.getMockTestById(req.params.id);
      if (!test) {
        return res.status(404).json({ message: "Mock test not found" });
      }
      res.json(test);
    } catch (error) {
      console.error("Error fetching mock test:", error);
      res.status(500).json({ message: "Failed to fetch mock test" });
    }
  });
  app2.post("/api/mock-tests", isAuthenticated, async (req, res) => {
    try {
      const testData = insertMockTestSchema.parse({
        ...req.body,
        createdBy: req.user.id
      });
      const test = await storage.createMockTest(testData);
      res.status(201).json(test);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid test data", errors: error.errors });
      }
      console.error("Error creating mock test:", error);
      res.status(500).json({ message: "Failed to create mock test" });
    }
  });
  app2.post("/api/quiz-sessions", isAuthenticated, async (req, res) => {
    try {
      const sessionData = {
        ...req.body,
        userId: req.user.id,
        startTime: /* @__PURE__ */ new Date(),
        status: "active"
      };
      const session2 = await storage.createQuizSession(sessionData);
      res.status(201).json(session2);
    } catch (error) {
      console.error("Error creating quiz session:", error);
      res.status(500).json({ message: "Failed to create quiz session" });
    }
  });
  app2.get("/api/quiz-sessions/:id", isAuthenticated, async (req, res) => {
    try {
      const session2 = await storage.getQuizSession(req.params.id, req.user.id);
      if (!session2) {
        return res.status(404).json({ message: "Quiz session not found" });
      }
      res.json(session2);
    } catch (error) {
      console.error("Error fetching quiz session:", error);
      res.status(500).json({ message: "Failed to fetch quiz session" });
    }
  });
  app2.patch("/api/quiz-sessions/:id", isAuthenticated, async (req, res) => {
    try {
      const session2 = await storage.updateQuizSession(req.params.id, req.body, req.user.id);
      res.json(session2);
    } catch (error) {
      console.error("Error updating quiz session:", error);
      res.status(500).json({ message: "Failed to update quiz session" });
    }
  });
  app2.post("/api/quiz-sessions/:id/submit", isAuthenticated, async (req, res) => {
    try {
      const result = await storage.submitQuizSession(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      console.error("Error submitting quiz session:", error);
      res.status(500).json({ message: "Failed to submit quiz session" });
    }
  });
  app2.post("/api/quiz-sessions/:id/pause", isAuthenticated, async (req, res) => {
    try {
      const session2 = await storage.pauseQuizSession(req.params.id, req.user.id);
      res.json(session2);
    } catch (error) {
      console.error("Error pausing quiz session:", error);
      res.status(500).json({ message: "Failed to pause quiz session" });
    }
  });
  app2.post("/api/quiz-sessions/:id/resume", isAuthenticated, async (req, res) => {
    try {
      const session2 = await storage.resumeQuizSession(req.params.id, req.user.id);
      res.json(session2);
    } catch (error) {
      console.error("Error resuming quiz session:", error);
      res.status(500).json({ message: "Failed to resume quiz session" });
    }
  });
  app2.post("/api/quiz-sessions/:sessionId/answers", isAuthenticated, async (req, res) => {
    try {
      const answerData = {
        ...req.body,
        sessionId: req.params.sessionId,
        submittedAt: /* @__PURE__ */ new Date()
      };
      const answer = await storage.saveQuizAnswer(answerData, req.user.id);
      res.status(201).json(answer);
    } catch (error) {
      console.error("Error saving quiz answer:", error);
      res.status(500).json({ message: "Failed to save answer" });
    }
  });
  app2.get("/api/quiz-sessions/:sessionId/answers", isAuthenticated, async (req, res) => {
    try {
      const answers = await storage.getQuizAnswers(req.params.sessionId, req.user.id);
      res.json(answers);
    } catch (error) {
      console.error("Error fetching quiz answers:", error);
      res.status(500).json({ message: "Failed to fetch answers" });
    }
  });
  app2.post("/api/test-attempts", isAuthenticated, async (req, res) => {
    try {
      const attemptData = {
        ...req.body,
        userId: req.user.id
      };
      const attempt = await storage.createTestAttempt(attemptData);
      res.status(201).json(attempt);
    } catch (error) {
      console.error("Error creating test attempt:", error);
      res.status(500).json({ message: "Failed to create test attempt" });
    }
  });
  app2.put("/api/test-attempts/:id", isAuthenticated, async (req, res) => {
    try {
      const attempt = await storage.updateTestAttempt(req.params.id, req.body);
      res.json(attempt);
    } catch (error) {
      console.error("Error updating test attempt:", error);
      res.status(500).json({ message: "Failed to update test attempt" });
    }
  });
  app2.get("/api/my-test-attempts", isAuthenticated, async (req, res) => {
    try {
      const attempts = await storage.getUserTestAttempts(req.user.id);
      res.json(attempts);
    } catch (error) {
      console.error("Error fetching test attempts:", error);
      res.status(500).json({ message: "Failed to fetch test attempts" });
    }
  });
  app2.get("/api/quiz-sessions/:sessionId/results", isAuthenticated, async (req, res) => {
    try {
      const results = await storage.getQuizResults(req.params.sessionId, req.user.id);
      if (!results) {
        return res.status(404).json({ message: "Results not found" });
      }
      res.json(results);
    } catch (error) {
      console.error("Error fetching quiz results:", error);
      res.status(500).json({ message: "Failed to fetch results" });
    }
  });
  app2.get("/api/results/analytics", isAuthenticated, async (req, res) => {
    try {
      const { period, subjectId, examType } = req.query;
      const analytics = await storage.getUserAnalytics(req.user.id, {
        period,
        subjectId,
        examType
      });
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });
  app2.get("/api/results/performance-report", isAuthenticated, async (req, res) => {
    try {
      const report = await storage.getUserPerformanceReport(req.user.id);
      res.json(report);
    } catch (error) {
      console.error("Error fetching performance report:", error);
      res.status(500).json({ message: "Failed to fetch performance report" });
    }
  });
  app2.get("/api/results/leaderboard", isAuthenticated, async (req, res) => {
    try {
      const { examType, period } = req.query;
      const leaderboard = await storage.getLeaderboard({
        examType,
        period,
        limit: 50
      });
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });
  app2.get("/api/my-progress", isAuthenticated, async (req, res) => {
    try {
      const progress = await storage.getUserProgress(req.user.id);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });
  app2.get("/api/my-bookmarks", isAuthenticated, async (req, res) => {
    try {
      const bookmarks = await storage.getUserBookmarks(req.user.claims.sub);
      res.json(bookmarks);
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
      res.status(500).json({ message: "Failed to fetch bookmarks" });
    }
  });
  app2.post("/api/bookmarks", isAuthenticated, async (req, res) => {
    try {
      const { questionId } = req.body;
      await storage.addBookmark(req.user.claims.sub, questionId);
      res.status(201).json({ message: "Question bookmarked" });
    } catch (error) {
      console.error("Error adding bookmark:", error);
      res.status(500).json({ message: "Failed to add bookmark" });
    }
  });
  app2.delete("/api/bookmarks/:questionId", isAuthenticated, async (req, res) => {
    try {
      await storage.removeBookmark(req.user.claims.sub, req.params.questionId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing bookmark:", error);
      res.status(500).json({ message: "Failed to remove bookmark" });
    }
  });
  app2.get("/api/admin/users", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const { search, role, status } = req.query;
      const users2 = await storage.getAllUsers({ search, role, status });
      res.json(users2);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });
  app2.put("/api/admin/users/:id/role", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const { role } = req.body;
      const updatedUser = await storage.updateUserRole(req.params.id, role);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });
  app2.delete("/api/admin/users/:id", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      await storage.deleteUser(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });
  app2.get("/api/admin/exam-categories", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const categories = await storage.getExamCategoriesWithStats();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching exam categories:", error);
      res.status(500).json({ message: "Failed to fetch exam categories" });
    }
  });
  app2.post("/api/admin/exam-categories", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const category = await storage.createExamCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating exam category:", error);
      res.status(500).json({ message: "Failed to create exam category" });
    }
  });
  app2.put("/api/admin/exam-categories/:id", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const category = await storage.updateExamCategory(req.params.id, req.body);
      res.json(category);
    } catch (error) {
      console.error("Error updating exam category:", error);
      res.status(500).json({ message: "Failed to update exam category" });
    }
  });
  app2.get("/api/admin/subjects", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const { categoryId } = req.query;
      const subjects2 = await storage.getSubjectsWithStats(categoryId);
      res.json(subjects2);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });
  app2.get("/api/admin/questions", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const { search, categoryId, subjectId } = req.query;
      const questions2 = await storage.getQuestionsForAdmin({ search, categoryId, subjectId });
      res.json(questions2);
    } catch (error) {
      console.error("Error fetching admin questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });
  app2.post("/api/admin/questions", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const questionData = { ...req.body, createdBy: req.user.claims.sub };
      const question = await storage.createQuestion(questionData);
      res.status(201).json(question);
    } catch (error) {
      console.error("Error creating question:", error);
      res.status(500).json({ message: "Failed to create question" });
    }
  });
  app2.post("/api/admin/questions/bulk-import", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const count2 = await storage.bulkImportQuestions(req.file, req.user.claims.sub);
      res.json({ count: count2, message: "Questions imported successfully" });
    } catch (error) {
      console.error("Error bulk importing questions:", error);
      res.status(500).json({ message: "Failed to import questions" });
    }
  });
  app2.get("/api/admin/subscription-plans", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const plans = await storage.getSubscriptionPlansWithStats();
      res.json(plans);
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({ message: "Failed to fetch subscription plans" });
    }
  });
  app2.post("/api/admin/subscription-plans", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const plan = await storage.createSubscriptionPlan(req.body);
      res.status(201).json(plan);
    } catch (error) {
      console.error("Error creating subscription plan:", error);
      res.status(500).json({ message: "Failed to create subscription plan" });
    }
  });
  app2.get("/api/admin/user-subscriptions", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const { status } = req.query;
      const subscriptions = await storage.getUserSubscriptionsForAdmin({ status });
      res.json(subscriptions);
    } catch (error) {
      console.error("Error fetching user subscriptions:", error);
      res.status(500).json({ message: "Failed to fetch user subscriptions" });
    }
  });
  app2.get("/api/admin/subscription-stats", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const stats = await storage.getSubscriptionStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching subscription stats:", error);
      res.status(500).json({ message: "Failed to fetch subscription stats" });
    }
  });
  app2.get("/api/admin/analytics", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const { period = "30d" } = req.query;
      const analytics = await storage.getAnalyticsData(period);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });
  app2.get("/api/admin/reports/download", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const { type, period } = req.query;
      const csvData = await storage.generateReport(type, period);
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="${type}-report.csv"`);
      res.send(csvData);
    } catch (error) {
      console.error("Error generating report:", error);
      res.status(500).json({ message: "Failed to generate report" });
    }
  });
  app2.get("/api/admin/stats", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      const [usersCount, questionsCount, subscriptionsCount] = await Promise.all([
        storage.getUsersCount(),
        storage.getQuestionsCount(),
        storage.getActiveSubscriptionsCount()
      ]);
      res.json({
        totalUsers: usersCount,
        totalQuestions: questionsCount,
        activeSubscriptions: subscriptionsCount,
        monthlyRevenue: 284500
        // This would come from Stripe
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });
  app2.post("/api/get-or-create-subscription", isAuthenticated, async (req, res) => {
    const userId = req.user.claims.sub;
    let user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.stripeSubscriptionId) {
      try {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        const invoice = await stripe.invoices.retrieve(subscription.latest_invoice, {
          expand: ["payment_intent"]
        });
        const paymentIntent = invoice.payment_intent;
        res.json({
          subscriptionId: subscription.id,
          clientSecret: paymentIntent && typeof paymentIntent === "object" ? paymentIntent.client_secret : null
        });
        return;
      } catch (error) {
        console.error("Error retrieving subscription:", error);
      }
    }
    if (!user.email) {
      return res.status(400).json({ message: "No user email on file" });
    }
    try {
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: `${user.firstName} ${user.lastName}`.trim()
        });
        customerId = customer.id;
      }
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{
          price: process.env.STRIPE_PRICE_ID || "price_default"
        }],
        payment_behavior: "default_incomplete",
        expand: ["latest_invoice.payment_intent"]
      });
      await storage.updateUserStripeInfo(userId, customerId, subscription.id);
      const invoice = subscription.latest_invoice;
      res.json({
        subscriptionId: subscription.id,
        clientSecret: invoice.payment_intent?.client_secret
      });
    } catch (error) {
      console.error("Error creating subscription:", error);
      return res.status(400).json({ error: { message: error.message } });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
var __filename = fileURLToPath(import.meta.url);
var __dirname = path3.dirname(__filename);
app.use(express2.static(path3.join(__dirname, "../client/dist")));
app.get("/api/health", (req, res) => res.json({
  status: "healthy",
  timestamp: (/* @__PURE__ */ new Date()).toISOString()
}));
app.use((req, res, next) => {
  const start = Date.now();
  const path4 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path4.startsWith("/api")) {
      let logLine = `${req.method} ${path4} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    if (status >= 500) {
      console.error(err);
    }
  });
  app.get("*", (_req, res) => {
    res.sendFile(path3.join(__dirname, "../client/dist/index.html"));
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`Server is running on http://localhost:${port}`);
    log(`API available at http://localhost:${port}/api`);
    log(`Serving static files from ${path3.join(__dirname, "../client/dist")}`);
  });
})();
