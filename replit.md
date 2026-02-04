# Medical Inventory AI

## Overview

A medical inventory management system with AI-powered analysis capabilities. The application provides a chat-based interface where users can input medical inventory data and receive AI-generated purchasing recommendations, risk assessments, and explanations. Built as a full-stack TypeScript application with a React frontend and Express backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite with React plugin

The frontend follows a standard component-based architecture with pages in `client/src/pages/`, reusable components in `client/src/components/`, and custom hooks in `client/src/hooks/`. Path aliases are configured (`@/` for client source, `@shared/` for shared code).

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **AI Integration**: OpenAI API (via Replit AI Integrations)
- **Build**: esbuild for production bundling

The server uses a simple route registration pattern in `server/routes.ts`. The main endpoint (`/api/analyze`) accepts inventory data input and returns AI-generated analysis using OpenAI's chat completions API.

### Data Layer
- **Database**: PostgreSQL (provisioned via Replit)
- **Schema Location**: `shared/schema.ts`
- **Migrations**: Drizzle Kit with `db:push` command

Current schema includes:
- `analysisRequests`: Stores input/output pairs for AI analysis
- `users`: Basic user table (placeholder for auth)
- Auth-related tables in `shared/models/auth.ts` for Replit Auth integration
- Chat/conversation models in `shared/models/chat.ts`

### API Design
Routes are defined in `shared/routes.ts` using a type-safe pattern with Zod schemas for validation. The main API endpoint:
- `POST /api/analyze` - Submit inventory data for AI analysis

### Development vs Production
- Development: Vite dev server with HMR, served through Express middleware
- Production: Static files built to `dist/public`, served by Express

## External Dependencies

### AI Services
- **OpenAI API**: Used for medical inventory analysis via `gpt-5.1` model
- **Configuration**: Uses `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables (Replit AI Integrations)

### Database
- **PostgreSQL**: Required via `DATABASE_URL` environment variable
- **Session Storage**: connect-pg-simple for session persistence

### Authentication (Optional)
- Replit Auth integration available in `server/replit_integrations/auth/`
- Uses OpenID Connect with Passport.js

### Additional Integrations
The `server/replit_integrations/` directory contains pre-built modules for:
- **Audio**: Voice chat with speech-to-text/text-to-speech
- **Chat**: Conversation persistence and streaming
- **Image**: Image generation via OpenAI
- **Batch**: Rate-limited batch processing utilities

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `@tanstack/react-query`: Server state management
- `zod`: Schema validation
- `openai`: AI API client
- Radix UI components for accessible UI primitives