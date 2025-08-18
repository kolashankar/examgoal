import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./googleAuth";
import { insertQuestionSchema, insertMockTestSchema } from "@shared/schema";
import { z } from "zod";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // AUTH ENGINE - Complete authentication system
  app.get('/api/auth/user', async (req: any, res) => {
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

  // Local signup route
  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { email, password, firstName, lastName, targetExam } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Create new user
      const newUser = await storage.upsertUser({
        email,
        firstName,
        lastName,
        targetExam,
        role: 'student'
      });

      res.status(201).json({ message: "User created successfully", user: newUser });
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  // Update user profile
  app.patch('/api/auth/profile', isAuthenticated, async (req: any, res) => {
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

  // Get user dashboard stats
  app.get('/api/auth/dashboard-stats', isAuthenticated, async (req: any, res) => {
    try {
      const stats = await storage.getUserDashboardStats(req.user.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // EXAM ENGINE - Complete exam and subject CRUD operations
  
  // Exam Categories CRUD
  app.get('/api/exam-categories', async (req, res) => {
    try {
      const categories = await storage.getExamCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching exam categories:", error);
      res.status(500).json({ message: "Failed to fetch exam categories" });
    }
  });

  app.post('/api/exam-categories', isAuthenticated, async (req: any, res) => {
    try {
      const category = await storage.createExamCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating exam category:", error);
      res.status(500).json({ message: "Failed to create exam category" });
    }
  });

  app.patch('/api/exam-categories/:id', isAuthenticated, async (req: any, res) => {
    try {
      const category = await storage.updateExamCategory(req.params.id, req.body);
      res.json(category);
    } catch (error) {
      console.error("Error updating exam category:", error);
      res.status(500).json({ message: "Failed to update exam category" });
    }
  });

  app.delete('/api/exam-categories/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteExamCategory(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting exam category:", error);
      res.status(500).json({ message: "Failed to delete exam category" });
    }
  });

  // Subjects CRUD
  app.get('/api/subjects', async (req, res) => {
    try {
      const { categoryId } = req.query;
      const subjects = await storage.getSubjects(categoryId as string);
      res.json(subjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.get('/api/subjects/:categoryId', async (req, res) => {
    try {
      const subjects = await storage.getSubjectsByCategory(req.params.categoryId);
      res.json(subjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.post('/api/subjects', isAuthenticated, async (req: any, res) => {
    try {
      const subject = await storage.createSubject(req.body);
      res.status(201).json(subject);
    } catch (error) {
      console.error("Error creating subject:", error);
      res.status(500).json({ message: "Failed to create subject" });
    }
  });

  app.patch('/api/subjects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const subject = await storage.updateSubject(req.params.id, req.body);
      res.json(subject);
    } catch (error) {
      console.error("Error updating subject:", error);
      res.status(500).json({ message: "Failed to update subject" });
    }
  });

  app.delete('/api/subjects/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteSubject(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting subject:", error);
      res.status(500).json({ message: "Failed to delete subject" });
    }
  });

  // Chapters CRUD
  app.get('/api/chapters/:subjectId', async (req, res) => {
    try {
      const chapters = await storage.getChaptersBySubject(req.params.subjectId);
      res.json(chapters);
    } catch (error) {
      console.error("Error fetching chapters:", error);
      res.status(500).json({ message: "Failed to fetch chapters" });
    }
  });

  app.post('/api/chapters', isAuthenticated, async (req: any, res) => {
    try {
      const chapter = await storage.createChapter(req.body);
      res.status(201).json(chapter);
    } catch (error) {
      console.error("Error creating chapter:", error);
      res.status(500).json({ message: "Failed to create chapter" });
    }
  });

  app.patch('/api/chapters/:id', isAuthenticated, async (req: any, res) => {
    try {
      const chapter = await storage.updateChapter(req.params.id, req.body);
      res.json(chapter);
    } catch (error) {
      console.error("Error updating chapter:", error);
      res.status(500).json({ message: "Failed to update chapter" });
    }
  });

  app.delete('/api/chapters/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteChapter(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting chapter:", error);
      res.status(500).json({ message: "Failed to delete chapter" });
    }
  });

  // Topics CRUD
  app.get('/api/topics/:chapterId', async (req, res) => {
    try {
      const topics = await storage.getTopicsByChapter(req.params.chapterId);
      res.json(topics);
    } catch (error) {
      console.error("Error fetching topics:", error);
      res.status(500).json({ message: "Failed to fetch topics" });
    }
  });

  app.post('/api/topics', isAuthenticated, async (req: any, res) => {
    try {
      const topic = await storage.createTopic(req.body);
      res.status(201).json(topic);
    } catch (error) {
      console.error("Error creating topic:", error);
      res.status(500).json({ message: "Failed to create topic" });
    }
  });

  app.patch('/api/topics/:id', isAuthenticated, async (req: any, res) => {
    try {
      const topic = await storage.updateTopic(req.params.id, req.body);
      res.json(topic);
    } catch (error) {
      console.error("Error updating topic:", error);
      res.status(500).json({ message: "Failed to update topic" });
    }
  });

  app.delete('/api/topics/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteTopic(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting topic:", error);
      res.status(500).json({ message: "Failed to delete topic" });
    }
  });

  // QUIZ ENGINE - Complete questions and quiz sessions management
  
  // Questions CRUD
  app.get('/api/questions', async (req, res) => {
    try {
      const { subjectId, chapterId, topicId, examCategoryId, limit, offset } = req.query;
      const questions = await storage.getQuestions({
        subjectId: subjectId as string,
        chapterId: chapterId as string,
        topicId: topicId as string,
        examCategoryId: examCategoryId as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      });
      res.json(questions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.get('/api/questions/:id', async (req, res) => {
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

  // Protected question management routes
  app.post('/api/questions', isAuthenticated, async (req: any, res) => {
    try {
      const questionData = insertQuestionSchema.parse({
        ...req.body,
        createdBy: req.user.id,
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

  app.put('/api/questions/:id', isAuthenticated, async (req, res) => {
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

  app.delete('/api/questions/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteQuestion(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting question:", error);
      res.status(500).json({ message: "Failed to delete question" });
    }
  });

  // Mock test routes
  app.get('/api/mock-tests', async (req, res) => {
    try {
      const { examCategoryId } = req.query;
      const tests = await storage.getMockTests(examCategoryId as string);
      res.json(tests);
    } catch (error) {
      console.error("Error fetching mock tests:", error);
      res.status(500).json({ message: "Failed to fetch mock tests" });
    }
  });

  app.get('/api/mock-tests/:id', async (req, res) => {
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

  app.post('/api/mock-tests', isAuthenticated, async (req: any, res) => {
    try {
      const testData = insertMockTestSchema.parse({
        ...req.body,
        createdBy: req.user.id,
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

  // TIMER ENGINE - Complete quiz session timing and state management
  
  // Quiz session management
  app.post('/api/quiz-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const sessionData = {
        ...req.body,
        userId: req.user.id,
        startTime: new Date(),
        status: 'active'
      };
      const session = await storage.createQuizSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating quiz session:", error);
      res.status(500).json({ message: "Failed to create quiz session" });
    }
  });

  app.get('/api/quiz-sessions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const session = await storage.getQuizSession(req.params.id, req.user.id);
      if (!session) {
        return res.status(404).json({ message: "Quiz session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Error fetching quiz session:", error);
      res.status(500).json({ message: "Failed to fetch quiz session" });
    }
  });

  app.patch('/api/quiz-sessions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const session = await storage.updateQuizSession(req.params.id, req.body, req.user.id);
      res.json(session);
    } catch (error) {
      console.error("Error updating quiz session:", error);
      res.status(500).json({ message: "Failed to update quiz session" });
    }
  });

  app.post('/api/quiz-sessions/:id/submit', isAuthenticated, async (req: any, res) => {
    try {
      const result = await storage.submitQuizSession(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      console.error("Error submitting quiz session:", error);
      res.status(500).json({ message: "Failed to submit quiz session" });
    }
  });

  app.post('/api/quiz-sessions/:id/pause', isAuthenticated, async (req: any, res) => {
    try {
      const session = await storage.pauseQuizSession(req.params.id, req.user.id);
      res.json(session);
    } catch (error) {
      console.error("Error pausing quiz session:", error);
      res.status(500).json({ message: "Failed to pause quiz session" });
    }
  });

  app.post('/api/quiz-sessions/:id/resume', isAuthenticated, async (req: any, res) => {
    try {
      const session = await storage.resumeQuizSession(req.params.id, req.user.id);
      res.json(session);
    } catch (error) {
      console.error("Error resuming quiz session:", error);
      res.status(500).json({ message: "Failed to resume quiz session" });
    }
  });

  // Answer submission and tracking
  app.post('/api/quiz-sessions/:sessionId/answers', isAuthenticated, async (req: any, res) => {
    try {
      const answerData = {
        ...req.body,
        sessionId: req.params.sessionId,
        submittedAt: new Date()
      };
      const answer = await storage.saveQuizAnswer(answerData, req.user.id);
      res.status(201).json(answer);
    } catch (error) {
      console.error("Error saving quiz answer:", error);
      res.status(500).json({ message: "Failed to save answer" });
    }
  });

  app.get('/api/quiz-sessions/:sessionId/answers', isAuthenticated, async (req: any, res) => {
    try {
      const answers = await storage.getQuizAnswers(req.params.sessionId, req.user.id);
      res.json(answers);
    } catch (error) {
      console.error("Error fetching quiz answers:", error);
      res.status(500).json({ message: "Failed to fetch answers" });
    }
  });

  // Test attempt routes
  app.post('/api/test-attempts', isAuthenticated, async (req: any, res) => {
    try {
      const attemptData = {
        ...req.body,
        userId: req.user.id,
      };
      const attempt = await storage.createTestAttempt(attemptData);
      res.status(201).json(attempt);
    } catch (error) {
      console.error("Error creating test attempt:", error);
      res.status(500).json({ message: "Failed to create test attempt" });
    }
  });

  app.put('/api/test-attempts/:id', isAuthenticated, async (req, res) => {
    try {
      const attempt = await storage.updateTestAttempt(req.params.id, req.body);
      res.json(attempt);
    } catch (error) {
      console.error("Error updating test attempt:", error);
      res.status(500).json({ message: "Failed to update test attempt" });
    }
  });

  app.get('/api/my-test-attempts', isAuthenticated, async (req: any, res) => {
    try {
      const attempts = await storage.getUserTestAttempts(req.user.id);
      res.json(attempts);
    } catch (error) {
      console.error("Error fetching test attempts:", error);
      res.status(500).json({ message: "Failed to fetch test attempts" });
    }
  });

  // RESULT ENGINE - Complete scoring, analytics and performance tracking
  
  // Quiz results and scoring
  app.get('/api/quiz-sessions/:sessionId/results', isAuthenticated, async (req: any, res) => {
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

  app.get('/api/results/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const { period, subjectId, examType } = req.query;
      const analytics = await storage.getUserAnalytics(req.user.id, {
        period: period as string,
        subjectId: subjectId as string,
        examType: examType as string
      });
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.get('/api/results/performance-report', isAuthenticated, async (req: any, res) => {
    try {
      const report = await storage.getUserPerformanceReport(req.user.id);
      res.json(report);
    } catch (error) {
      console.error("Error fetching performance report:", error);
      res.status(500).json({ message: "Failed to fetch performance report" });
    }
  });

  app.get('/api/results/leaderboard', isAuthenticated, async (req: any, res) => {
    try {
      const { examType, period } = req.query;
      const leaderboard = await storage.getLeaderboard({
        examType: examType as string,
        period: period as string,
        limit: 50
      });
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Progress tracking routes
  app.get('/api/my-progress', isAuthenticated, async (req: any, res) => {
    try {
      const progress = await storage.getUserProgress(req.user.id);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  // Bookmark routes
  app.get('/api/my-bookmarks', isAuthenticated, async (req: any, res) => {
    try {
      const bookmarks = await storage.getUserBookmarks(req.user.claims.sub);
      res.json(bookmarks);
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
      res.status(500).json({ message: "Failed to fetch bookmarks" });
    }
  });

  app.post('/api/bookmarks', isAuthenticated, async (req: any, res) => {
    try {
      const { questionId } = req.body;
      await storage.addBookmark(req.user.claims.sub, questionId);
      res.status(201).json({ message: "Question bookmarked" });
    } catch (error) {
      console.error("Error adding bookmark:", error);
      res.status(500).json({ message: "Failed to add bookmark" });
    }
  });

  app.delete('/api/bookmarks/:questionId', isAuthenticated, async (req: any, res) => {
    try {
      await storage.removeBookmark(req.user.claims.sub, req.params.questionId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing bookmark:", error);
      res.status(500).json({ message: "Failed to remove bookmark" });
    }
  });

  // Admin user management routes
  app.get('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { search, role, status } = req.query;
      const users = await storage.getAllUsers({ search, role, status });
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.put('/api/admin/users/:id/role', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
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

  app.delete('/api/admin/users/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      await storage.deleteUser(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // Admin exam management routes
  app.get('/api/admin/exam-categories', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const categories = await storage.getExamCategoriesWithStats();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching exam categories:", error);
      res.status(500).json({ message: "Failed to fetch exam categories" });
    }
  });

  app.post('/api/admin/exam-categories', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const category = await storage.createExamCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating exam category:", error);
      res.status(500).json({ message: "Failed to create exam category" });
    }
  });

  app.put('/api/admin/exam-categories/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const category = await storage.updateExamCategory(req.params.id, req.body);
      res.json(category);
    } catch (error) {
      console.error("Error updating exam category:", error);
      res.status(500).json({ message: "Failed to update exam category" });
    }
  });

  app.get('/api/admin/subjects', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { categoryId } = req.query;
      const subjects = await storage.getSubjectsWithStats(categoryId as string);
      res.json(subjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  // Admin question management routes
  app.get('/api/admin/questions', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { search, categoryId, subjectId } = req.query;
      const questions = await storage.getQuestionsForAdmin({ search, categoryId, subjectId });
      res.json(questions);
    } catch (error) {
      console.error("Error fetching admin questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.post('/api/admin/questions', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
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

  app.post('/api/admin/questions/bulk-import', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Handle CSV file upload and parsing
      const count = await storage.bulkImportQuestions(req.file, req.user.claims.sub);
      res.json({ count, message: "Questions imported successfully" });
    } catch (error) {
      console.error("Error bulk importing questions:", error);
      res.status(500).json({ message: "Failed to import questions" });
    }
  });

  // Admin subscription management routes
  app.get('/api/admin/subscription-plans', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const plans = await storage.getSubscriptionPlansWithStats();
      res.json(plans);
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({ message: "Failed to fetch subscription plans" });
    }
  });

  app.post('/api/admin/subscription-plans', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const plan = await storage.createSubscriptionPlan(req.body);
      res.status(201).json(plan);
    } catch (error) {
      console.error("Error creating subscription plan:", error);
      res.status(500).json({ message: "Failed to create subscription plan" });
    }
  });

  app.get('/api/admin/user-subscriptions', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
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

  app.get('/api/admin/subscription-stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const stats = await storage.getSubscriptionStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching subscription stats:", error);
      res.status(500).json({ message: "Failed to fetch subscription stats" });
    }
  });

  // Admin analytics routes
  app.get('/api/admin/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { period = '30d' } = req.query;
      const analytics = await storage.getAnalyticsData(period as string);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.get('/api/admin/reports/download', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { type, period } = req.query;
      const csvData = await storage.generateReport(type as string, period as string);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${type}-report.csv"`);
      res.send(csvData);
    } catch (error) {
      console.error("Error generating report:", error);
      res.status(500).json({ message: "Failed to generate report" });
    }
  });

  // Original admin stats route
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      // Check if user is admin
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const [usersCount, questionsCount, subscriptionsCount] = await Promise.all([
        storage.getUsersCount(),
        storage.getQuestionsCount(),
        storage.getActiveSubscriptionsCount(),
      ]);

      res.json({
        totalUsers: usersCount,
        totalQuestions: questionsCount,
        activeSubscriptions: subscriptionsCount,
        monthlyRevenue: 284500, // This would come from Stripe
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  // Subscription routes
  app.post('/api/get-or-create-subscription', isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    let user = await storage.getUser(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.stripeSubscriptionId) {
      try {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        const invoice = await stripe.invoices.retrieve(subscription.latest_invoice as string, {
          expand: ['payment_intent'],
        });
        const paymentIntent = (invoice as any).payment_intent;

        res.json({
          subscriptionId: subscription.id,
          clientSecret: paymentIntent && typeof paymentIntent === 'object' ? (paymentIntent as any).client_secret : null,
        });
        return;
      } catch (error) {
        console.error("Error retrieving subscription:", error);
      }
    }
    
    if (!user.email) {
      return res.status(400).json({ message: 'No user email on file' });
    }

    try {
      let customerId = user.stripeCustomerId;
      
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: `${user.firstName} ${user.lastName}`.trim(),
        });
        customerId = customer.id;
      }

      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{
          price: process.env.STRIPE_PRICE_ID || 'price_default',
        }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
      });

      await storage.updateUserStripeInfo(userId, customerId, subscription.id);
  
      const invoice = subscription.latest_invoice as any;
      res.json({
        subscriptionId: subscription.id,
        clientSecret: invoice.payment_intent?.client_secret,
      });
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      return res.status(400).json({ error: { message: error.message } });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
