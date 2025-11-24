# Apple Sign-Up Screen Application

## Overview

This is a single-purpose authentication application that implements an Apple-inspired sign-up screen. The project is built with a modern web stack featuring React on the frontend and Express on the backend, with a focus on clean, minimalist design following Apple's Human Interface Guidelines (HIG). The application captures user sign-up data (email and password) and logs it to the server console for demonstration purposes.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server for fast HMR and optimized production builds
- **Wouter** for lightweight client-side routing (currently single route)

**UI Component System**
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- Component configuration follows the "new-york" style variant
- Custom design system extends base Tailwind with Apple-inspired spacing, typography, and color schemes

**State Management & Data Fetching**
- **TanStack Query (React Query)** for server state management
- **React Hook Form** with **Zod** validation for form handling
- Type-safe form validation using shared schemas between client and server

**Design System**
- Custom color palette using HSL CSS variables for light/dark mode support
- Apple-specific typography system (SF Pro Display with system font fallbacks)
- Consistent spacing primitives (2, 4, 6, 8 unit scale)
- Elevation and shadow system for depth hierarchy

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript for the HTTP server
- Dual-mode server setup:
  - Development: `server/index-dev.ts` with Vite middleware integration
  - Production: `server/index-prod.ts` serving pre-built static assets
- Custom request logging middleware with timestamp formatting

**API Design**
- RESTful endpoint structure under `/api` prefix
- Single POST endpoint (`/api/signup`) for user registration
- JSON request/response format with CORS and credentials support

**Data Validation**
- Shared Zod schemas (`@shared/schema`) ensure type safety across client and server
- Runtime validation on API endpoints prevents invalid data processing

### Data Storage Solutions

**Current Implementation**
- **In-Memory Storage** (`MemStorage` class) for development/demonstration
- Simple Map-based storage for user data with UUID generation
- Interface-based storage abstraction (`IStorage`) allows for easy migration

**Database Configuration (Prepared)**
- **Drizzle ORM** configured for PostgreSQL
- Schema definition in `shared/schema.ts` with users table
- Migration system ready (`drizzle-kit`) for database evolution
- **Neon Database** driver (`@neondatabase/serverless`) for serverless PostgreSQL
- Session storage configured with `connect-pg-simple` for PostgreSQL-backed sessions

**Schema Design**
- Users table with UUID primary keys, username, and password fields
- Zod validation schemas derived from Drizzle table definitions
- Separate sign-up schema with email validation (8+ character password requirement)

### Authentication and Authorization Mechanisms

**Current State**
- Basic form-based authentication UI implemented
- No actual authentication/session management in place yet
- Password and email collected but not hashed or stored persistently

**Prepared Infrastructure**
- Express session middleware configuration present
- PostgreSQL session store configured for production-ready session management
- Database schema includes user authentication fields

**Security Considerations**
- HTTPS enforcement ready (credentials: "include" in fetch configuration)
- CORS configuration for cross-origin requests
- Input validation via Zod schemas prevents injection attacks
- Raw request body preservation for webhook signature verification

### External Dependencies

**UI Framework Components**
- **Radix UI**: Comprehensive collection of unstyled, accessible UI primitives
  - Dialog, Popover, Dropdown, Toast, Form controls, and 20+ other components
  - All components are accessible and keyboard-navigable by default

**Styling & Design**
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Type-safe component variant management
- **clsx** & **tailwind-merge**: Conditional class name management

**Form Management**
- **React Hook Form**: Performant form state management
- **@hookform/resolvers**: Integration layer for Zod validation
- **Zod**: TypeScript-first schema validation

**Data Fetching**
- **TanStack Query**: Async state management with caching, background updates
- Custom query client configuration with 401 handling

**Database & ORM**
- **Drizzle ORM**: TypeScript ORM with zero-cost abstractions
- **drizzle-zod**: Generate Zod schemas from Drizzle tables
- **@neondatabase/serverless**: Serverless-optimized PostgreSQL driver

**Development Tools**
- **Replit-specific plugins**: Cartographer, dev banner, runtime error overlay
- **tsx**: TypeScript execution for development server
- **esbuild**: Fast JavaScript bundler for production builds

**Utility Libraries**
- **nanoid**: Secure random ID generation
- **date-fns**: Modern date utility library
- **lucide-react**: Icon library (Apple logo, form icons)

### Build & Deployment

**Development Workflow**
- `npm run dev`: Runs Vite dev server with HMR through Express middleware
- `npm run check`: TypeScript type checking across entire codebase
- `npm run db:push`: Push Drizzle schema changes to database

**Production Build**
- `npm run build`: 
  1. Vite builds client to `dist/public`
  2. esbuild bundles server to `dist/index.js`
- `npm start`: Runs production server serving static assets
- Client assets served from Express static middleware

**Module System**
- ESM modules throughout (type: "module" in package.json)
- Path aliases configured for clean imports (@/, @shared/, @assets/)
- Shared code directory for type-safe client-server communication