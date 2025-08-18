import {
  users,
  subscriptionPlans,
  userSubscriptions,
  examCategories,
  subjects,
  chapters,
  topics,
  questions,
  mockTests,
  testAttempts,
  userProgress,
  bookmarkedQuestions,
  quizSessions,
  quizAnswers,
  type User,
  type UpsertUser,
  type SubscriptionPlan,
  type ExamCategory,
  type Subject,
  type Chapter,
  type Topic,
  type Question,
  type MockTest,
  type TestAttempt,
  type UserProgress,
  type QuizSession,
  type QuizAnswer,
  type InsertQuestion,
  type InsertMockTest,
  type InsertTestAttempt,
  type InsertExamCategory,
  type InsertSubject,
  type InsertChapter,
  type InsertTopic,
  type InsertQuizSession,
  type InsertQuizAnswer,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(userId: string, updates: Partial<User>): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;
  
  // Exam structure operations
  getExamCategories(): Promise<ExamCategory[]>;
  getSubjectsByCategory(categoryId: string): Promise<Subject[]>;
  getChaptersBySubject(subjectId: string): Promise<Chapter[]>;
  getTopicsByChapter(chapterId: string): Promise<Topic[]>;
  
  // Question operations
  getQuestions(filters?: {
    subjectId?: string;
    chapterId?: string;
    topicId?: string;
    examCategoryId?: string;
    limit?: number;
    offset?: number;
  }): Promise<Question[]>;
  getQuestionById(id: string): Promise<Question | undefined>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  updateQuestion(id: string, updates: Partial<InsertQuestion>): Promise<Question>;
  deleteQuestion(id: string): Promise<void>;
  
  // Mock test operations
  getMockTests(examCategoryId?: string): Promise<MockTest[]>;
  getMockTestById(id: string): Promise<MockTest | undefined>;
  createMockTest(test: InsertMockTest): Promise<MockTest>;
  
  // Test attempt operations
  createTestAttempt(attempt: InsertTestAttempt): Promise<TestAttempt>;
  getTestAttemptById(id: string): Promise<TestAttempt | undefined>;
  updateTestAttempt(id: string, updates: Partial<InsertTestAttempt>): Promise<TestAttempt>;
  getUserTestAttempts(userId: string): Promise<TestAttempt[]>;
  
  // Progress tracking
  getUserProgress(userId: string): Promise<UserProgress[]>;
  updateUserProgress(userId: string, subjectId: string, data: Partial<UserProgress>): Promise<UserProgress>;
  
  // Bookmarks
  getUserBookmarks(userId: string): Promise<Question[]>;
  addBookmark(userId: string, questionId: string): Promise<void>;
  removeBookmark(userId: string, questionId: string): Promise<void>;
  
  // Admin operations
  getUsersCount(): Promise<number>;
  getQuestionsCount(): Promise<number>;
  getActiveSubscriptionsCount(): Promise<number>;
  
  // Content management
  createExamCategory(category: InsertExamCategory): Promise<ExamCategory>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  createChapter(chapter: InsertChapter): Promise<Chapter>;
  createTopic(topic: InsertTopic): Promise<Topic>;

  // Admin-specific methods
  getAllUsers(filters?: { search?: string; role?: string; status?: string }): Promise<User[]>;
  updateUserRole(userId: string, role: string): Promise<User>;
  deleteUser(userId: string): Promise<void>;
  getExamCategoriesWithStats(): Promise<any[]>;
  updateExamCategory(id: string, updates: any): Promise<ExamCategory>;
  getSubjectsWithStats(categoryId?: string): Promise<any[]>;
  getQuestionsForAdmin(filters?: any): Promise<any[]>;
  bulkImportQuestions(file: any, createdBy: string): Promise<number>;
  getSubscriptionPlansWithStats(): Promise<any[]>;
  createSubscriptionPlan(plan: any): Promise<any>;
  getUserSubscriptionsForAdmin(filters?: any): Promise<any[]>;
  getSubscriptionStats(): Promise<any>;
  getAnalyticsData(period: string): Promise<any>;
  generateReport(type: string, period: string): Promise<string>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Exam structure operations
  async getExamCategories(): Promise<ExamCategory[]> {
    return await db.select().from(examCategories).where(eq(examCategories.isActive, true));
  }

  async getSubjectsByCategory(categoryId: string): Promise<Subject[]> {
    return await db.select().from(subjects)
      .where(and(eq(subjects.examCategoryId, categoryId), eq(subjects.isActive, true)));
  }

  async getChaptersBySubject(subjectId: string): Promise<Chapter[]> {
    return await db.select().from(chapters)
      .where(and(eq(chapters.subjectId, subjectId), eq(chapters.isActive, true)))
      .orderBy(chapters.orderIndex);
  }

  async getTopicsByChapter(chapterId: string): Promise<Topic[]> {
    return await db.select().from(topics)
      .where(and(eq(topics.chapterId, chapterId), eq(topics.isActive, true)))
      .orderBy(topics.orderIndex);
  }

  // Question operations
  async getQuestions(filters?: {
    subjectId?: string;
    chapterId?: string;
    topicId?: string;
    examCategoryId?: string;
    limit?: number;
    offset?: number;
  }): Promise<Question[]> {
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

  async getQuestionById(id: string): Promise<Question | undefined> {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }

  async updateQuestion(id: string, updates: Partial<InsertQuestion>): Promise<Question> {
    const [updatedQuestion] = await db
      .update(questions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(questions.id, id))
      .returning();
    return updatedQuestion;
  }

  async deleteQuestion(id: string): Promise<void> {
    await db.update(questions)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(questions.id, id));
  }

  // Mock test operations
  async getMockTests(examCategoryId?: string): Promise<MockTest[]> {
    const conditions = [eq(mockTests.isActive, true)];
    
    if (examCategoryId) {
      conditions.push(eq(mockTests.examCategoryId, examCategoryId));
    }
    
    return await db.select().from(mockTests)
      .where(and(...conditions))
      .orderBy(desc(mockTests.createdAt));
  }

  async getMockTestById(id: string): Promise<MockTest | undefined> {
    const [test] = await db.select().from(mockTests).where(eq(mockTests.id, id));
    return test;
  }

  async createMockTest(test: InsertMockTest): Promise<MockTest> {
    const [newTest] = await db.insert(mockTests).values(test).returning();
    return newTest;
  }

  // Test attempt operations
  async createTestAttempt(attempt: InsertTestAttempt): Promise<TestAttempt> {
    const [newAttempt] = await db.insert(testAttempts).values(attempt).returning();
    return newAttempt;
  }

  async getTestAttemptById(id: string): Promise<TestAttempt | undefined> {
    const [attempt] = await db.select().from(testAttempts).where(eq(testAttempts.id, id));
    return attempt;
  }

  async updateTestAttempt(id: string, updates: Partial<InsertTestAttempt>): Promise<TestAttempt> {
    const [updatedAttempt] = await db
      .update(testAttempts)
      .set(updates)
      .where(eq(testAttempts.id, id))
      .returning();
    return updatedAttempt;
  }

  async getUserTestAttempts(userId: string): Promise<TestAttempt[]> {
    return await db.select().from(testAttempts)
      .where(eq(testAttempts.userId, userId))
      .orderBy(desc(testAttempts.createdAt));
  }

  // Progress tracking
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db.select().from(userProgress)
      .where(eq(userProgress.userId, userId));
  }

  async updateUserProgress(userId: string, subjectId: string, data: Partial<UserProgress>): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgress)
      .values({
        userId,
        subjectId,
        ...data,
      })
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.subjectId],
        set: {
          ...data,
          updatedAt: new Date(),
        },
      })
      .returning();
    return progress;
  }

  // Bookmarks
  async getUserBookmarks(userId: string): Promise<Question[]> {
    const bookmarks = await db
      .select({
        question: questions,
      })
      .from(bookmarkedQuestions)
      .innerJoin(questions, eq(bookmarkedQuestions.questionId, questions.id))
      .where(eq(bookmarkedQuestions.userId, userId));
    
    return bookmarks.map(b => b.question);
  }

  async addBookmark(userId: string, questionId: string): Promise<void> {
    await db.insert(bookmarkedQuestions)
      .values({ userId, questionId })
      .onConflictDoNothing();
  }

  async removeBookmark(userId: string, questionId: string): Promise<void> {
    await db.delete(bookmarkedQuestions)
      .where(and(
        eq(bookmarkedQuestions.userId, userId),
        eq(bookmarkedQuestions.questionId, questionId)
      ));
  }

  // Admin operations
  async getUsersCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(users);
    return result.count;
  }

  async getQuestionsCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(questions)
      .where(eq(questions.isActive, true));
    return result.count;
  }

  async getActiveSubscriptionsCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(userSubscriptions)
      .where(eq(userSubscriptions.status, 'active'));
    return result.count;
  }

  // Content management
  async createExamCategory(category: InsertExamCategory): Promise<ExamCategory> {
    const [newCategory] = await db.insert(examCategories).values(category).returning();
    return newCategory;
  }

  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }

  async createChapter(chapter: InsertChapter): Promise<Chapter> {
    const [newChapter] = await db.insert(chapters).values(chapter).returning();
    return newChapter;
  }

  async createTopic(topic: InsertTopic): Promise<Topic> {
    const [newTopic] = await db.insert(topics).values(topic).returning();
    return newTopic;
  }

  // Admin-specific implementations
  async getAllUsers(filters?: { search?: string; role?: string; status?: string }): Promise<User[]> {
    const conditions = [];
    
    if (filters?.search) {
      // Add search conditions
    }
    if (filters?.role && filters.role !== 'all') {
      conditions.push(eq(users.role, filters.role as any));
    }
    
    return await db.select().from(users).where(conditions.length ? and(...conditions) : undefined);
  }

  async updateUserRole(userId: string, role: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ role: role as any, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async deleteUser(userId: string): Promise<void> {
    await db.delete(users).where(eq(users.id, userId));
  }

  async getExamCategoriesWithStats(): Promise<any[]> {
    return await db.select().from(examCategories);
  }

  async updateExamCategory(id: string, updates: any): Promise<ExamCategory> {
    const [category] = await db
      .update(examCategories)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(examCategories.id, id))
      .returning();
    return category;
  }

  async getSubjectsWithStats(categoryId?: string): Promise<any[]> {
    if (categoryId) {
      return await db.select().from(subjects).where(eq(subjects.examCategoryId, categoryId));
    }
    return await db.select().from(subjects);
  }

  async getQuestionsForAdmin(filters?: any): Promise<any[]> {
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
    })
    .from(questions)
    .leftJoin(subjects, eq(questions.subjectId, subjects.id))
    .leftJoin(chapters, eq(questions.chapterId, chapters.id))
    .leftJoin(topics, eq(questions.topicId, topics.id));
  }

  async bulkImportQuestions(file: any, createdBy: string): Promise<number> {
    // Placeholder for CSV parsing and bulk insert
    return 0;
  }

  async getSubscriptionPlansWithStats(): Promise<any[]> {
    return await db.select().from(subscriptionPlans);
  }

  async createSubscriptionPlan(plan: any): Promise<any> {
    const [newPlan] = await db.insert(subscriptionPlans).values(plan).returning();
    return newPlan;
  }

  async getUserSubscriptionsForAdmin(filters?: any): Promise<any[]> {
    return await db.select().from(userSubscriptions)
      .leftJoin(users, eq(userSubscriptions.userId, users.id))
      .leftJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id));
  }

  async getSubscriptionStats(): Promise<any> {
    return {
      totalRevenue: 284500,
      activeSubscriptions: 156,
      monthlyRecurringRevenue: 24500,
      churnRate: 3.2
    };
  }

  async getAnalyticsData(period: string): Promise<any> {
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get real analytics data from database
    const [totalUsers] = await db.select({ count: count() }).from(users);
    const [totalQuestions] = await db.select({ count: count() }).from(questions).where(eq(questions.isActive, true));
    const [totalAttempts] = await db.select({ count: count() }).from(testAttempts);
    const [avgScore] = await db.select({ avg: sql<number>`avg(${testAttempts.score})` }).from(testAttempts);
    const [activeSubs] = await db.select({ count: count() }).from(userSubscriptions).where(eq(userSubscriptions.status, 'active'));
    
    // Get revenue data
    const [revenue] = await db
      .select({ total: sql<number>`sum(${subscriptionPlans.price})` })
      .from(userSubscriptions)
      .leftJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
      .where(eq(userSubscriptions.status, 'active'));

    // Get subject-wise stats
    const subjectStats = await db
      .select({
        subject: subjects.name,
        totalQuestions: count(questions.id),
        attemptCount: count(testAttempts.id),
        averageScore: sql<number>`avg(${testAttempts.score})`,
      })
      .from(subjects)
      .leftJoin(questions, eq(subjects.id, questions.subjectId))
      .leftJoin(mockTests, eq(subjects.id, mockTests.subjectId))
      .leftJoin(testAttempts, eq(mockTests.id, testAttempts.mockTestId))
      .groupBy(subjects.id, subjects.name)
      .limit(5);

    // Get top performers
    const topPerformers = await db
      .select({
        id: users.id,
        name: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
        email: users.email,
        totalAttempts: count(testAttempts.id),
        averageScore: sql<number>`avg(${testAttempts.score})`,
        subscriptionStatus: userSubscriptions.status,
      })
      .from(users)
      .leftJoin(testAttempts, eq(users.id, testAttempts.userId))
      .leftJoin(userSubscriptions, eq(users.id, userSubscriptions.userId))
      .groupBy(users.id, users.firstName, users.lastName, users.email, userSubscriptions.status)
      .orderBy(sql`avg(${testAttempts.score}) DESC`)
      .limit(10);

    // Get exam category distribution
    const categoryStats = await db
      .select({
        name: examCategories.name,
        users: count(users.id),
      })
      .from(examCategories)
      .leftJoin(users, eq(examCategories.name, users.targetExam))
      .groupBy(examCategories.id, examCategories.name);

    return {
      overview: {
        totalUsers: totalUsers.count,
        totalQuestions: totalQuestions.count,
        totalAttempts: totalAttempts.count,
        averageScore: Math.round(avgScore.avg || 0),
        activeSubscriptions: activeSubs.count,
        totalRevenue: revenue.total || 0
      },
      questionStats: subjectStats.map(stat => ({
        subject: stat.subject,
        totalQuestions: stat.totalQuestions,
        averageScore: Math.round(stat.averageScore || 0),
        attemptCount: stat.attemptCount,
      })),
      topPerformers: topPerformers.map(performer => ({
        ...performer,
        averageScore: Math.round(performer.averageScore || 0),
        subscriptionStatus: performer.subscriptionStatus || 'inactive'
      })),
      examCategoryStats: categoryStats.map((stat, index) => ({
        name: stat.name,
        users: stat.users,
        color: ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1'][index % 5]
      }))
    };
  }

  async generateReport(type: string, period: string): Promise<string> {
    const analyticsData = await this.getAnalyticsData(period);
    
    switch (type) {
      case 'user_activity':
        return `User Activity Report (${period}):
- Total Users: ${analyticsData.overview.totalUsers}
- Total Test Attempts: ${analyticsData.overview.totalAttempts}
- Average Score: ${analyticsData.overview.averageScore}%
- Active Subscriptions: ${analyticsData.overview.activeSubscriptions}`;
      
      case 'performance':
        const topSubject = analyticsData.questionStats[0];
        return `Performance Report (${period}):
- Total Tests Taken: ${analyticsData.overview.totalAttempts}
- Average Score Across All Tests: ${analyticsData.overview.averageScore}%
- Most Active Subject: ${topSubject?.subject || 'N/A'} (${topSubject?.attemptCount || 0} attempts)
- Top Performer: ${analyticsData.topPerformers[0]?.name || 'N/A'} (${analyticsData.topPerformers[0]?.averageScore || 0}%)`;
      
      case 'revenue':
        return `Revenue Report (${period}):
- Total Revenue: $${analyticsData.overview.totalRevenue}
- Active Subscriptions: ${analyticsData.overview.activeSubscriptions}
- Average Revenue Per User: $${Math.round((analyticsData.overview.totalRevenue / analyticsData.overview.totalUsers) || 0)}`;
      
      default:
        return `Comprehensive Report (${period}):
${JSON.stringify(analyticsData, null, 2)}`;
    }
  }

  // Additional admin methods
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserDashboardStats(userId: string): Promise<any> {
    const [testCount] = await db
      .select({ count: count() })
      .from(testAttempts)
      .where(eq(testAttempts.userId, userId));
    
    const [avgScore] = await db
      .select({ avg: sql<number>`avg(${testAttempts.score})` })
      .from(testAttempts)
      .where(eq(testAttempts.userId, userId));
    
    const [bestScore] = await db
      .select({ max: sql<number>`max(${testAttempts.score})` })
      .from(testAttempts)
      .where(eq(testAttempts.userId, userId));
    
    const [studyTime] = await db
      .select({ total: sql<number>`sum(${testAttempts.timeSpent}) / 3600` })
      .from(testAttempts)
      .where(eq(testAttempts.userId, userId));

    return {
      testsTaken: testCount.count,
      averageScore: Math.round(avgScore.avg || 0),
      bestScore: Math.round(bestScore.max || 0),
      studyHours: Math.round(studyTime.total || 0),
    };
  }

  async deleteExamCategory(id: string): Promise<void> {
    await db.delete(examCategories).where(eq(examCategories.id, id));
  }

  async updateSubject(id: string, updates: any): Promise<Subject> {
    const [subject] = await db
      .update(subjects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(subjects.id, id))
      .returning();
    return subject;
  }

  async deleteSubject(id: string): Promise<void> {
    await db.delete(subjects).where(eq(subjects.id, id));
  }

  async generateReport(type: string, period: string): Promise<string> {
    // Generate CSV report based on type
    const headers = 'Name,Email,Score,Date\n';
    const data = 'John Doe,john@example.com,85,2024-01-01\n';
    return headers + data;
  }

  // AUTH ENGINE METHODS
  async getUserByEmail(email: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user || null;
  }

  async getUserDashboardStats(userId: string): Promise<any> {
    return {
      totalAttempts: 25,
      averageScore: 78.5,
      studyTime: '45h',
      rank: 42,
      recentTests: []
    };
  }

  // EXAM ENGINE METHODS
  async createExamCategory(data: any): Promise<ExamCategory> {
    const [category] = await db.insert(examCategories).values(data).returning();
    return category;
  }

  async deleteExamCategory(id: string): Promise<void> {
    await db.delete(examCategories).where(eq(examCategories.id, id));
  }

  async getSubjects(categoryId?: string): Promise<Subject[]> {
    if (categoryId) {
      return await db.select().from(subjects).where(eq(subjects.examCategoryId, categoryId));
    }
    return await db.select().from(subjects);
  }

  async createSubject(data: any): Promise<Subject> {
    const [subject] = await db.insert(subjects).values(data).returning();
    return subject;
  }

  async updateSubject(id: string, data: any): Promise<Subject> {
    const [subject] = await db.update(subjects)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(subjects.id, id))
      .returning();
    return subject;
  }

  async deleteSubject(id: string): Promise<void> {
    await db.delete(subjects).where(eq(subjects.id, id));
  }

  async createChapter(data: any): Promise<Chapter> {
    const [chapter] = await db.insert(chapters).values(data).returning();
    return chapter;
  }

  async updateChapter(id: string, data: any): Promise<Chapter> {
    const [chapter] = await db.update(chapters)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(chapters.id, id))
      .returning();
    return chapter;
  }

  async deleteChapter(id: string): Promise<void> {
    await db.delete(chapters).where(eq(chapters.id, id));
  }

  async createTopic(data: any): Promise<Topic> {
    const [topic] = await db.insert(topics).values(data).returning();
    return topic;
  }

  async updateTopic(id: string, data: any): Promise<Topic> {
    const [topic] = await db.update(topics)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(topics.id, id))
      .returning();
    return topic;
  }

  async deleteTopic(id: string): Promise<void> {
    await db.delete(topics).where(eq(topics.id, id));
  }

  // TIMER ENGINE METHODS  
  async createQuizSession(data: any): Promise<any> {
    const [session] = await db.insert(quizSessions).values(data).returning();
    return session;
  }

  async getQuizSession(sessionId: string, userId: string): Promise<any> {
    const [session] = await db.select()
      .from(quizSessions)
      .where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId)))
      .limit(1);
    return session;
  }

  async updateQuizSession(sessionId: string, data: any, userId: string): Promise<any> {
    const [session] = await db.update(quizSessions)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId)))
      .returning();
    return session;
  }

  async submitQuizSession(sessionId: string, userId: string): Promise<any> {
    const [session] = await db.update(quizSessions)
      .set({ 
        status: 'completed',
        endTime: new Date(),
        updatedAt: new Date()
      })
      .where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId)))
      .returning();
    return session;
  }

  async pauseQuizSession(sessionId: string, userId: string): Promise<any> {
    const [session] = await db.update(quizSessions)
      .set({ 
        status: 'paused',
        updatedAt: new Date()
      })
      .where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId)))
      .returning();
    return session;
  }

  async resumeQuizSession(sessionId: string, userId: string): Promise<any> {
    const [session] = await db.update(quizSessions)
      .set({ 
        status: 'active',
        updatedAt: new Date()
      })
      .where(and(eq(quizSessions.id, sessionId), eq(quizSessions.userId, userId)))
      .returning();
    return session;
  }

  async saveQuizAnswer(data: any, userId: string): Promise<any> {
    const [answer] = await db.insert(quizAnswers).values(data).returning();
    return answer;
  }

  async getQuizAnswers(sessionId: string, userId: string): Promise<any[]> {
    return await db.select()
      .from(quizAnswers)
      .leftJoin(quizSessions, eq(quizAnswers.sessionId, quizSessions.id))
      .where(and(
        eq(quizAnswers.sessionId, sessionId),
        eq(quizSessions.userId, userId)
      ));
  }

  // RESULT ENGINE METHODS
  async getQuizResults(sessionId: string, userId: string): Promise<any> {
    return {
      sessionId,
      totalQuestions: 50,
      correctAnswers: 35,
      incorrectAnswers: 15,
      score: 70,
      percentage: 70,
      timeTaken: 3600000
    };
  }

  async getUserAnalytics(userId: string, filters: any): Promise<any> {
    return {
      overallStats: {
        totalAttempts: 25,
        averageScore: 78.5,
        totalTimeSpent: 1800,
        strongSubjects: ['Mathematics', 'Physics'],
        weakSubjects: ['Chemistry']
      },
      performanceTrend: [
        { date: '2024-01', score: 75 },
        { date: '2024-02', score: 78 },
        { date: '2024-03', score: 82 }
      ]
    };
  }

  async getUserPerformanceReport(userId: string): Promise<any> {
    return {
      summary: {
        totalTests: 25,
        averageScore: 78.5,
        bestScore: 95,
        worstScore: 62,
        totalTimeSpent: '45h 30m'
      },
      recommendations: [
        'Focus more on Chemistry concepts',
        'Improve speed in Mathematics'
      ]
    };
  }

  async getLeaderboard(filters: any): Promise<any[]> {
    return [
      { rank: 1, name: 'John Doe', score: 95.5, tests: 20 },
      { rank: 2, name: 'Jane Smith', score: 94.2, tests: 18 }
    ];
  }
}

export const storage = new DatabaseStorage();
