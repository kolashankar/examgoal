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

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Exam structure routes
  app.get('/api/exam-categories', async (req, res) => {
    try {
      const categories = await storage.getExamCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching exam categories:", error);
      res.status(500).json({ message: "Failed to fetch exam categories" });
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

  app.get('/api/chapters/:subjectId', async (req, res) => {
    try {
      const chapters = await storage.getChaptersBySubject(req.params.subjectId);
      res.json(chapters);
    } catch (error) {
      console.error("Error fetching chapters:", error);
      res.status(500).json({ message: "Failed to fetch chapters" });
    }
  });

  app.get('/api/topics/:chapterId', async (req, res) => {
    try {
      const topics = await storage.getTopicsByChapter(req.params.chapterId);
      res.json(topics);
    } catch (error) {
      console.error("Error fetching topics:", error);
      res.status(500).json({ message: "Failed to fetch topics" });
    }
  });

  // Question routes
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
        createdBy: req.user.claims.sub,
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
        createdBy: req.user.claims.sub,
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

  // Test attempt routes
  app.post('/api/test-attempts', isAuthenticated, async (req: any, res) => {
    try {
      const attemptData = {
        ...req.body,
        userId: req.user.claims.sub,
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
      const attempts = await storage.getUserTestAttempts(req.user.claims.sub);
      res.json(attempts);
    } catch (error) {
      console.error("Error fetching test attempts:", error);
      res.status(500).json({ message: "Failed to fetch test attempts" });
    }
  });

  // Progress tracking routes
  app.get('/api/my-progress', isAuthenticated, async (req: any, res) => {
    try {
      const progress = await storage.getUserProgress(req.user.claims.sub);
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

  // Admin routes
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
