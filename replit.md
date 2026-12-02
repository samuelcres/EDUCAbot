# EDUCAbot - Educational Chatbot Platform

## Overview

EDUCAbot is a conversational AI platform designed for teacher professional development and peer learning in Spanish primary education. The application facilitates knowledge sharing among teachers in four key pedagogical areas: Attention to Diversity, Methodology, Coexistence, and Assessment. Teachers can either share their educational experiences or learn from their peers through an intelligent chatbot interface that provides personalized feedback and recommendations.

The platform features a multi-step user journey including GDPR compliance, area selection with grade and subject specification, and an interactive chat interface powered by AI for educational content processing and feedback generation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state and local React state for UI state
- **UI Framework**: Radix UI primitives with shadcn/ui components for accessibility-first design
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **Theme System**: Custom light/dark mode implementation with localStorage persistence

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL session store
- **Development**: Hot module replacement via Vite integration in development mode

### Database Schema
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Provider**: Neon Database (serverless PostgreSQL)
- **Schema**: Minimal user table structure with UUID primary keys
- **Migrations**: Managed through Drizzle Kit with schema-first approach

### Component Architecture
- **Design System**: Custom design system based on Material Design principles
- **Component Library**: Comprehensive set of reusable React components
- **Layout Strategy**: Card-based layouts with consistent spacing using Tailwind units
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Accessibility**: ARIA compliant components with keyboard navigation support

### State Flow Management
- **Multi-step Wizard**: Progressive disclosure pattern for user onboarding
- **Chat State**: Immutable state updates with message history persistence
- **Form Handling**: React Hook Form with Zod validation schemas
- **Loading States**: Optimistic UI updates with typing indicators

## External Dependencies

### Database Infrastructure
- **Neon Database**: Serverless PostgreSQL for production data storage
- **Connection Pooling**: Built-in connection pooling through Neon's serverless driver
- **Session Store**: PostgreSQL-backed session storage using connect-pg-simple

### UI Component Libraries
- **Radix UI**: Headless UI primitives for accessibility and behavior
- **Lucide React**: Icon library for consistent iconography
- **Date-fns**: Date manipulation utilities
- **Class Variance Authority**: Type-safe variant API for component styling

### Development Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration
- **TypeScript**: Static type checking across the entire application
- **Replit Integration**: Development environment with live preview and debugging

### Fonts and Assets
- **Google Fonts**: Inter for UI elements and Source Sans Pro for content
- **Image Assets**: Educational institution logos stored in attached_assets directory
- **Font Loading**: Preconnected font resources for optimal loading performance

### Build and Deployment
- **Production Build**: Vite for client-side bundling, ESBuild for server bundling
- **Static Assets**: Served from dist/public directory in production
- **Environment Variables**: Database connection and configuration through environment variables
- **Development Server**: Integrated Vite dev server with Express proxy
## EDUCAbot v2 (diciembre 2026)

- **Interfaz principal** (`client/index.html`): conversación guiada con retroalimentación de IA tras cada respuesta, revisión de los cuatro requisitos de Buena Práctica Docente, ficha editable antes de guardar, modo Aprender apoyado en el repositorio, plan de mejora, borrador automático en el navegador y descarga/carga en .json. La interfaz anterior sigue disponible en `/clasica.html`.
- **IA en el servidor** (`server/ai.ts`): `POST /api/ai` con las instrucciones en el servidor. Se activa con el secreto `ANTHROPIC_API_KEY`. Opcionales: `ANTHROPIC_MODEL`, `ANTHROPIC_MODEL_QUICK`, `AI_DAILY_LIMIT` (por defecto 3000 llamadas/día) y límite de 60 llamadas cada 15 minutos por IP.
- **Persistencia** (`server/storage.ts`): con `DATABASE_URL` se usa PostgreSQL (`DbStorage`); las tablas se crean solas y, si el repositorio está vacío, se cargan las 32 prácticas curadas. Sin `DATABASE_URL` se usa memoria (se pierde al reiniciar).
- **Valoraciones**: solo se guardan las reales de los docentes; se eliminaron las valoraciones base generadas automáticamente. `GET /api/ratings/summary` devuelve media, número y últimos comentarios.
