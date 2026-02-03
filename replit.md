# Vibe Tracker

## Overview

Vibe Tracker is a gamified habit tracking mobile application built with React Native and Expo. The app focuses on making discipline feel exciting through visual energy and active session tracking. It features three default "tracks" (Physical Grind, Deep Flow, Zen Home) with timer-based sessions, streak tracking, and a Hall of Fame for lifetime statistics.

The application uses a monorepo structure with client code (React Native/Expo), server code (Express), and shared types/schemas. It's designed with a dark, high-energy aesthetic featuring bold gradients and satisfying animations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React Native with Expo SDK 54 (new architecture enabled)
- **Navigation**: React Navigation v7 with native stack and bottom tabs
  - Tab Bar with 2 main tabs (Dashboard, Hall of Fame)
  - Fullscreen modal for session tracking
- **State Management**: TanStack React Query for server state, local React state for UI
- **Local Storage**: AsyncStorage for persisting habits, sessions, and stats on-device
- **Animations**: React Native Reanimated for smooth, performant animations
- **Styling**: StyleSheet with custom theme constants, no CSS-in-JS libraries

### Backend Architecture
- **Framework**: Express 5 running on Node.js with TypeScript (tsx for development)
- **API Pattern**: REST API with `/api` prefix for all routes
- **CORS**: Dynamic origin handling for Replit domains and localhost development
- **Current State**: Minimal routes registered - primarily serves as API foundation

### Data Storage Solutions
- **Client-side**: AsyncStorage for offline-first habit data persistence
- **Server-side**: Drizzle ORM configured for PostgreSQL (schema defined but not fully implemented)
- **Current Implementation**: MemStorage class for in-memory server storage (temporary)

### Database Schema
- Uses Drizzle ORM with PostgreSQL dialect
- Current schema includes a basic `users` table with id, username, password
- Schema validation with drizzle-zod for type-safe inserts

### Path Aliases
- `@/` maps to `./client/` directory
- `@shared/` maps to `./shared/` directory

### Build System
- Babel with module-resolver for path aliases
- esbuild for server production builds
- Custom build script for Expo static builds with Replit deployment support

## External Dependencies

### Third-Party Services
- **Expo**: Build and development platform for React Native
- **PostgreSQL**: Database (configured via DATABASE_URL environment variable)

### Key Libraries
- **expo-linear-gradient**: Gradient backgrounds for habit cards
- **expo-haptics**: Haptic feedback for button presses
- **lucide-react-native**: Icon library for UI icons
- **react-native-reanimated**: Animation library
- **react-native-gesture-handler**: Gesture handling
- **react-native-keyboard-controller**: Keyboard-aware scroll views

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `EXPO_PUBLIC_DOMAIN`: Public domain for API calls
- `REPLIT_DEV_DOMAIN`: Replit development domain
- `REPLIT_DOMAINS`: Comma-separated list of allowed CORS origins