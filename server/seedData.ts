import { db } from "./db";
import { 
  examCategories, 
  subjects, 
  chapters, 
  topics, 
  questions, 
  subscriptionPlans 
} from "@shared/schema";

export async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");

    // Seed subscription plans
    console.log("📦 Seeding subscription plans...");
    const plans = await db.insert(subscriptionPlans).values([
      {
        id: "plan_basic",
        name: "Basic Plan",
        description: "Access to basic features",
        price: 999, // $9.99
        duration: 30,
        features: ["Access to 500+ questions", "Basic mock tests", "Progress tracking"],
        stripePriceId: "price_basic",
        isActive: true
      },
      {
        id: "plan_premium",
        name: "Premium Plan", 
        description: "Full access to all features",
        price: 1999, // $19.99
        duration: 30,
        features: ["Unlimited questions", "All mock tests", "Advanced analytics", "Priority support"],
        stripePriceId: "price_premium",
        isActive: true
      }
    ]).onConflictDoNothing().returning();

    // Seed exam categories
    console.log("📚 Seeding exam categories...");
    const categories = await db.insert(examCategories).values([
      {
        id: "jee-main",
        name: "JEE Main",
        description: "Joint Entrance Examination - Main",
        isActive: true
      },
      {
        id: "jee-advanced", 
        name: "JEE Advanced",
        description: "Joint Entrance Examination - Advanced",
        isActive: true
      },
      {
        id: "neet",
        name: "NEET",
        description: "National Eligibility cum Entrance Test",
        isActive: true
      }
    ]).onConflictDoNothing().returning();

    // Seed subjects for JEE Main
    console.log("📖 Seeding subjects...");
    const subjectsData = await db.insert(subjects).values([
      {
        id: "physics-jee",
        examCategoryId: "jee-main",
        name: "Physics",
        description: "Physics for JEE Main",
        isActive: true,
        orderIndex: 1
      },
      {
        id: "chemistry-jee",
        examCategoryId: "jee-main", 
        name: "Chemistry",
        description: "Chemistry for JEE Main",
        isActive: true,
        orderIndex: 2
      },
      {
        id: "mathematics-jee",
        examCategoryId: "jee-main",
        name: "Mathematics", 
        description: "Mathematics for JEE Main",
        isActive: true,
        orderIndex: 3
      }
    ]).onConflictDoNothing().returning();

    // Seed chapters for Physics
    console.log("📝 Seeding chapters...");
    const chaptersData = await db.insert(chapters).values([
      {
        id: "mechanics",
        subjectId: "physics-jee",
        name: "Mechanics",
        description: "Laws of Motion, Work Energy Power",
        isActive: true,
        orderIndex: 1
      },
      {
        id: "thermodynamics",
        subjectId: "physics-jee",
        name: "Thermodynamics", 
        description: "Heat, Temperature and Thermal Properties",
        isActive: true,
        orderIndex: 2
      }
    ]).onConflictDoNothing().returning();

    // Seed topics for Mechanics
    console.log("🎯 Seeding topics...");
    const topicsData = await db.insert(topics).values([
      {
        id: "laws-of-motion",
        chapterId: "mechanics",
        name: "Laws of Motion",
        description: "Newton's Laws and Applications",
        isActive: true,
        orderIndex: 1
      },
      {
        id: "work-energy",
        chapterId: "mechanics", 
        name: "Work, Energy & Power",
        description: "Work-Energy Theorem and Conservation",
        isActive: true,
        orderIndex: 2
      }
    ]).onConflictDoNothing().returning();

    // Seed sample questions
    console.log("❓ Seeding sample questions...");
    const questionsData = await db.insert(questions).values([
      {
        id: "q1",
        examCategoryId: "jee-main",
        subjectId: "physics-jee",
        chapterId: "mechanics",
        topicId: "laws-of-motion",
        questionText: "A body of mass 2 kg is moving with velocity 10 m/s. What is its momentum?",
        questionType: "mcq",
        options: ["20 kg⋅m/s", "10 kg⋅m/s", "5 kg⋅m/s", "40 kg⋅m/s"],
        correctAnswer: "20 kg⋅m/s",
        explanation: "Momentum = mass × velocity = 2 kg × 10 m/s = 20 kg⋅m/s",
        difficulty: "easy",
        marks: 4,
        negativeMarks: 1,
        isActive: true,
        createdBy: "system"
      },
      {
        id: "q2", 
        examCategoryId: "jee-main",
        subjectId: "physics-jee",
        chapterId: "mechanics",
        topicId: "work-energy",
        questionText: "A force of 10 N displaces a body through 5 m. Calculate the work done.",
        questionType: "mcq",
        options: ["50 J", "15 J", "2 J", "0.5 J"],
        correctAnswer: "50 J",
        explanation: "Work = Force × displacement = 10 N × 5 m = 50 J",
        difficulty: "easy",
        marks: 4,
        negativeMarks: 1,
        isActive: true,
        createdBy: "system"
      }
    ]).onConflictDoNothing().returning();

    console.log("✅ Database seeding completed successfully!");
    console.log(`📦 Created ${plans.length} subscription plans`);
    console.log(`📚 Created ${categories.length} exam categories`);
    console.log(`📖 Created ${subjectsData.length} subjects`);
    console.log(`📝 Created ${chaptersData.length} chapters`);
    console.log(`🎯 Created ${topicsData.length} topics`);
    console.log(`❓ Created ${questionsData.length} questions`);

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => {
      console.log("🎉 Seeding completed!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Seeding failed:", error);
      process.exit(1);
    });
}