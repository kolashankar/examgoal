# ExamGOAL - Local Development Setup Guide

## Prerequisites

1. **Node.js** (v18 or higher)
2. **PostgreSQL** database
3. **Google OAuth App** (for authentication)
4. **Stripe Account** (for payments)

## Step 1: Download and Setup Project

1. Download/clone the project folder
2. Navigate to project directory:
   ```bash
   cd examgoal-project
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

## Step 2: Database Setup (PostgreSQL)

### Option A: Local PostgreSQL
1. Install PostgreSQL on your machine
2. Create a new database:
   ```sql
   CREATE DATABASE examgoal_db;
   ```
3. Note your connection details for the .env file

### Option B: Cloud Database (Recommended)
Use services like:
- **Neon** (PostgreSQL): https://neon.tech
- **Supabase**: https://supabase.com
- **Railway**: https://railway.app

## Step 3: Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth client ID"
5. Choose "Web application"
6. Add authorized redirect URIs:
   - For local development: `http://localhost:5000/api/auth/callback`
   - For production: `https://your-domain.com/api/auth/callback`
7. Copy your Client ID and Client Secret

## Step 4: Stripe Setup

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Get your API keys from "Developers" → "API keys"
3. Copy your Publishable key and Secret key
4. For subscriptions, create a product and price in Stripe Dashboard
5. Copy the Price ID (starts with `price_`)

## Step 5: Environment Variables

Create a `.env` file in the root directory with the following:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/examgoal_db
PGDATABASE=examgoal_db
PGHOST=localhost
PGPORT=5432
PGUSER=your_username
PGPASSWORD=your_password

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/callback

# Session Security
SESSION_SECRET=your_very_long_random_string_here

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
VITE_STRIPE_PUBLIC_KEY=pk_test_your_stripe_publishable_key
STRIPE_PRICE_ID=price_your_subscription_price_id

# App Configuration
NODE_ENV=development
PORT=5000
```

## Step 6: Database Schema Setup

Run the database migration and seed with sample data:
```bash
npm run db:push
tsx server/seedData.ts
```

## Step 7: Running the Application

### Development Mode (Recommended)
Start the development server (runs both backend and frontend):
```bash
npm run dev
```

This will:
- Start the Express server on port 5000
- Start the Vite development server for the React frontend
- Enable hot reloading for both backend and frontend

### Production Mode
Build and start the production version:
```bash
npm run build
npm start
```

## Step 8: Access the Application

1. Open your browser and go to: `http://localhost:5000`
2. You should see the ExamGOAL landing page
3. Click "Login" to test Google OAuth authentication
4. After login, you can access the student dashboard and admin panel

## Project Structure

```
examgoal-project/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/           # Utility functions
│   └── index.html
├── server/                 # Express backend
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API routes
│   ├── googleAuth.ts      # Google OAuth setup
│   ├── storage.ts         # Database operations
│   └── db.ts             # Database connection
├── shared/                # Shared types and schemas
│   └── schema.ts         # Database schema
├── package.json
├── .env                  # Environment variables
└── LOCAL_SETUP.md        # This file
```

## Database Tables

The application uses PostgreSQL with these main tables:
- `users` - User accounts and profiles
- `sessions` - User session storage
- `exam_categories` - Exam types (JEE, NEET, etc.)
- `subjects` - Subject areas within exams
- `chapters` - Chapters within subjects
- `topics` - Topics within chapters
- `questions` - Quiz questions
- `mock_tests` - Mock test configurations
- `test_attempts` - User test attempts and scores
- `user_progress` - Progress tracking
- `bookmarked_questions` - User bookmarks
- `subscription_plans` - Available subscription plans
- `user_subscriptions` - User subscription records

## Features Available

### For Students:
- Google OAuth login/logout
- Browse exam categories and subjects
- Take mock tests with timer
- Track progress and scores
- Bookmark questions
- Subscription management
- Responsive design with dark mode

### For Admins:
- Admin dashboard with statistics
- Question management (create, edit, delete)
- Mock test creation and management
- User management
- Content organization (categories, subjects, chapters)

## Troubleshooting

### Common Issues:

1. **Database connection fails:**
   - Check your DATABASE_URL is correct
   - Ensure PostgreSQL is running
   - Verify database exists

2. **Google OAuth not working:**
   - Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
   - Verify callback URL matches Google Console settings
   - Ensure Google+ API is enabled

3. **Stripe errors:**
   - Verify STRIPE_SECRET_KEY is correct
   - Check VITE_STRIPE_PUBLIC_KEY matches your account
   - Ensure STRIPE_PRICE_ID exists in your Stripe dashboard

4. **Port already in use:**
   - Change PORT in .env file
   - Or kill process using port 5000: `lsof -ti:5000 | xargs kill -9`

5. **Session errors:**
   - Generate a new SESSION_SECRET (long random string)
   - Ensure sessions table exists in database

## Additional Commands

- `npm run check` - TypeScript type checking
- `npm run build` - Build for production
- `npm run db:push` - Push database schema changes

## Support

If you encounter any issues during setup, check:
1. All environment variables are correctly set
2. Database is running and accessible
3. Google OAuth app is configured correctly
4. Stripe keys are valid

For production deployment, remember to:
- Use production database URLs
- Set NODE_ENV=production
- Use HTTPS for Google OAuth callbacks
- Use production Stripe keys