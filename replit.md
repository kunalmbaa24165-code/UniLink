# Overview

This is a dating application designed specifically for IIT/IIM students, featuring a Bumble-like interface with swipe-based matching. The application combines modern web technologies to create a secure, location-based dating platform with official institutional email verification and optional Aadhaar verification through DigiLocker integration.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built using React with TypeScript, utilizing a component-based architecture with modern UI patterns:

**Core Technologies:**
- React 18 with TypeScript for type safety and modern component patterns
- Vite as the build tool for fast development and optimized production builds
- Tailwind CSS for utility-first styling with custom design tokens
- Shadcn/ui component library for consistent, accessible UI components
- React Hook Form with Zod validation for robust form handling
- TanStack Query for server state management and caching
- Wouter for lightweight client-side routing

**UI/UX Design:**
- Mobile-first responsive design optimized for smartphone usage
- Card-based swipe interface mimicking popular dating apps
- Bottom navigation for easy thumb navigation
- Custom color scheme with CSS variables for theming support
- Gesture-based interactions for swiping profiles

## Backend Architecture
The server follows a RESTful API design with Express.js, implementing a clean separation of concerns:

**Core Technologies:**
- Express.js with TypeScript for the API server
- Drizzle ORM for type-safe database operations
- PostgreSQL with Neon Database for data persistence
- bcrypt for secure password hashing
- Session-based authentication (prepared for connect-pg-simple)

**API Structure:**
- `/api/auth/*` - Authentication endpoints (register, login, verify)
- `/api/discovery` - User discovery and recommendation engine
- `/api/swipe` - Swipe actions and match detection
- `/api/matches` - Match management and retrieval
- `/api/matches/:id/messages` - Real-time messaging system

**Security Implementation:**
- Email domain validation for IIT/IIM institutions
- OTP-based email verification system
- Password hashing with salt rounds
- Prepared infrastructure for DigiLocker integration

## Data Storage Solutions
The application uses PostgreSQL as the primary database with a well-structured relational schema:

**Database Schema:**
- `users` table: Core user information with profile data, location coordinates, and verification status
- `profiles` table: Tracks swipe actions between users (like, pass, super_like)
- `matches` table: Stores mutual matches when both users like each other
- `messages` table: Real-time chat messages between matched users

**Key Design Decisions:**
- JSON fields for arrays (profile images, interests) to maintain flexibility
- Decimal precision for location coordinates (latitude/longitude)
- Soft relationships with cascade deletes for data integrity
- Timestamp tracking for user activity and message ordering

## Authentication and Authorization
Multi-layered verification system ensuring user authenticity:

**Email Verification:**
- Domain-restricted registration to official IIT/IIM email addresses
- OTP-based verification with expiry timestamps
- Verification status tracking in user profiles

**Session Management:**
- Server-side session storage (ready for PostgreSQL session store)
- Secure cookie handling for authentication state
- Middleware-based route protection

**Future Security Enhancements:**
- DigiLocker API integration for optional Aadhaar verification
- Rate limiting for API endpoints
- Enhanced session security with CSRF protection

# External Dependencies

## Database and Infrastructure
- **Neon Database (PostgreSQL)**: Serverless PostgreSQL database for scalable data storage
- **Drizzle Kit**: Database migration and schema management tool

## UI and Development Tools
- **Radix UI Primitives**: Accessible, unstyled UI components for complex interactions
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Lucide Icons**: Consistent icon library for the user interface
- **React Hook Form**: Form state management with validation support
- **Zod**: TypeScript-first schema validation library

## Build and Development
- **Vite**: Modern build tool with hot module replacement for development
- **TypeScript**: Static type checking for enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds

## Planned Integrations
- **DigiLocker API**: Government-approved identity verification service
- **Geolocation Services**: Browser-based location detection for proximity matching
- **Push Notification Services**: Real-time messaging notifications
- **Image Upload Services**: Profile picture hosting and optimization

## Development and Deployment
- **Replit Environment**: Development platform with integrated deployment
- **Node.js Runtime**: JavaScript runtime for server execution
- **Express.js Middleware**: Request handling and routing infrastructure