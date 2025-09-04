# SMS Message Dashboard Application

## Overview

This is a full-stack SMS dashboard application built for receiving, displaying, and managing SMS messages from webhook endpoints. The application features a React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration. It provides real-time message updates via WebSocket connections and includes comprehensive filtering and search capabilities for managing incoming SMS messages.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite for build tooling
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Updates**: Custom WebSocket hook for live SMS message updates
- **Styling**: Tailwind CSS with custom CSS variables for theming

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints with WebSocket support for real-time features
- **Middleware**: Custom logging middleware for API request tracking
- **Error Handling**: Centralized error handling with structured error responses
- **Development**: Hot reloading with Vite integration in development mode

### Data Storage Solutions
- **Database**: PostgreSQL using Neon Database serverless driver
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema Management**: Shared schema definitions with Zod validation
- **Fallback Storage**: In-memory storage implementation for development/testing

### Authentication and Authorization
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple
- **User Model**: Basic username/password authentication schema
- **Security**: Session-based authentication with secure cookie handling

### External Dependencies
- **Database Provider**: Neon Database for serverless PostgreSQL
- **SMS Webhook Integration**: SignalWire webhook endpoint for receiving SMS messages
- **Real-time Communication**: WebSocket server for live message updates
- **Carrier Detection**: Simplified phone number-based carrier identification
- **UI Components**: Comprehensive set of Radix UI primitives for accessible interfaces
- **Form Handling**: React Hook Form with Zod resolvers for form validation
- **Date Handling**: date-fns for date formatting and manipulation

The architecture follows a clean separation of concerns with shared type definitions, modular component structure, and scalable database design. The application supports real-time features while maintaining type safety throughout the stack.