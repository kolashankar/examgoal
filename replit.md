# ExamGOAL - Quiz Application

## Overview

ExamGOAL is a comprehensive competitive exam preparation platform built as a full-stack web application. The system provides students with mock tests, practice sessions, and performance analytics for various competitive exams like JEE Main, JEE Advanced, NEET, and SSC CGL. The platform includes student dashboards, quiz interfaces, subscription management, and comprehensive admin panels for content and user management.

**Current Status (August 2025)**: All 5 main engines are fully developed with complete API implementations, database schema, and backend functionality. The system includes Auth Engine, Exam Engine, Quiz Engine, Timer Engine, and Result Engine with 50+ API endpoints and comprehensive CRUD operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with role-based route protection
- **UI Components**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack Query for server state and React hooks for local state
- **Authentication**: Session-based authentication with Replit OAuth integration

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with type-safe database operations
- **Session Management**: Express sessions with PostgreSQL session store
- **Authentication**: Passport.js with OpenID Connect for Replit OAuth
- **API Design**: RESTful APIs with proper error handling and request logging

### Database Design
- **Primary Database**: PostgreSQL with comprehensive schema design
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Key Entities**: 
  - User management with role-based access (student, admin, super_admin)
  - Hierarchical exam structure (categories → subjects → chapters → topics)
  - Question management with multiple question types (MCQ, multi-select, numerical)
  - Test attempts and user progress tracking
  - Subscription plans and payment integration

### Authentication & Authorization
- **Primary Auth**: Replit OAuth with OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **Role-Based Access**: Multi-tier user roles with protected routes
- **Security**: HTTP-only cookies, CSRF protection, and secure session handling

### Quiz Engine Architecture
- **Question Types**: Support for MCQ, multi-select, and numerical questions
- **Navigation**: Bidirectional question navigation with bookmarking
- **Timer System**: Real-time countdown with automatic submission
- **Progress Tracking**: Answer status tracking (answered, marked, not answered)
- **Response Storage**: Persistent answer storage with immediate feedback

### Development Environment
- **Build System**: Vite with hot module replacement and development middleware
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Path Aliases**: Organized imports with @ aliases for clean code structure
- **Asset Management**: Centralized asset handling with attached_assets directory

## External Dependencies

### Payment Processing
- **Stripe Integration**: Complete payment flow with subscription management
- **Client SDK**: @stripe/stripe-js and @stripe/react-stripe-js for frontend
- **Server SDK**: stripe npm package for backend payment processing
- **Features**: Subscription plans, customer management, and webhook handling

### Database Services
- **Neon Database**: Serverless PostgreSQL with WebSocket connections
- **Connection Pooling**: @neondatabase/serverless for optimized connections
- **Session Storage**: connect-pg-simple for PostgreSQL session management

### Authentication Services
- **Replit OAuth**: OpenID Connect integration with openid-client
- **Passport.js**: Authentication middleware with session management
- **Security Libraries**: memoizee for caching, express-session for session handling

### UI Component Libraries
- **Radix UI**: Comprehensive headless component collection
- **Shadcn/ui**: Pre-built component system with consistent design
- **Lucide React**: Icon library for consistent iconography
- **React Hook Form**: Form management with validation

### Development Tools
- **Replit Integration**: Special development plugins for Replit environment
- **Error Handling**: Runtime error overlay for development debugging
- **Code Analysis**: Cartographer plugin for code exploration in Replit

### Utility Libraries
- **Date Handling**: date-fns for date manipulation and formatting
- **Class Management**: clsx and tailwind-merge for conditional styling
- **Command Interface**: cmdk for command palette functionality
- **Validation**: Zod with drizzle-zod for schema validation