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
  type InsertQuestion,
  type InsertMockTest,
  type InsertTestAttempt,
  type InsertExamCategory,
  type InsertSubject,
  type InsertChapter,
  type InsertTopic,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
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
}

export const storage = new DatabaseStorage();
