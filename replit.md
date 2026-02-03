# Vibe Tracker

## Overview

Vibe Tracker is a gamified habit tracking mobile application built with React Native and Expo. The app focuses on making discipline feel exciting through visual energy and active session tracking. It features four default habits with two types:
- **Timed habits**: Physical Grind (Fitness), Deep Flow (Study/Work), Zen Home (Chores) - with count-up and countdown timers
- **Boolean habit**: Loved Ones (Social) - daily check-in without timer

The application uses a monorepo structure with client code (React Native/Expo), server code (Express), and shared types/schemas. It's designed with a dark, high-energy aesthetic featuring bold per-habit gradients and satisfying animations.

## Recent Changes

- **Custom habit creator/editor**: Create and edit habits with customizable name, type, icon, and color
- **Icon picker**: 20 icons available (heart, dumbbell, brain, home, star, sparkles, zap, sun, moon, coffee, book, music, palette, target, award, flag, flame, clock, users, smile)
- **Boolean habit toggle**: Tap check button again to undo completion
- **Calendar boolean icons**: Small colored icons at top-left of calendar day cells for completed boolean habits (up to 3 per day)
- **Hall of Fame dynamic filters**: Filters automatically include all habits (default + custom)
- **Per-habit color customization**: Each habit has its own color from an 18-color palette
- **Boolean habit type**: Daily check-in with tap-to-complete interface

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React Native with Expo SDK 54 (new architecture enabled)
- **Navigation**: React Navigation v7 with native stack and bottom tabs
  - Tab Bar with 2 main tabs (Dashboard, Hall of Fame)
  - Fullscreen modal for session tracking
  - Settings screen accessible from both tabs
- **State Management**: TanStack React Query for server state, local React state for UI
- **Local Storage**: AsyncStorage for persisting habits, sessions, stats, and theme settings
- **Animations**: React Native Reanimated for smooth, performant animations
- **Styling**: StyleSheet with custom theme constants, no CSS-in-JS libraries
- **Icons**: Lucide-react-native for all UI icons

### Habit Types
- **Timed (type: "timed")**: Sessions with count-up or countdown timer, START button + timer modal
- **Boolean (type: "boolean")**: Daily check-in with tap-to-complete, shows "Done today!" when completed

### Color System
- Each habit stores its own color in the `color` field
- ThemeContext manages `habitColors` map for runtime color changes
- `getHabitColor(habitId)` and `getHabitGradient(habitId)` for consistent color access
- 18-color palette available: pinks, reds, oranges, yellows, greens, teals, blues, purples
- Gradients can be toggled on/off via Settings

### Backend Architecture
- **Framework**: Express 5 running on Node.js with TypeScript (tsx for development)
- **API Pattern**: REST API with `/api` prefix for all routes
- **CORS**: Dynamic origin handling for Replit domains and localhost development
- **Current State**: Minimal routes registered - primarily serves as API foundation

### Data Storage Solutions
- **Client-side**: AsyncStorage for offline-first habit data persistence
- **Theme Settings**: AsyncStorage stores gradient toggle and habit colors separately
- **Server-side**: Drizzle ORM configured for PostgreSQL (schema defined but not fully implemented)

### Key Files
- `client/types/habit.ts`: Habit, Session, HabitStats types and DEFAULT_HABITS
- `client/constants/icons.ts`: ICON_MAP with 20 Lucide icons for habit customization
- `client/context/ThemeContext.tsx`: Per-habit color management
- `client/lib/storage.ts`: AsyncStorage operations for habits, sessions, stats
- `client/screens/DashboardScreen.tsx`: Main screen with habit cards
- `client/screens/SettingsScreen.tsx`: Theme, habit list, and "Create New Habit" button
- `client/screens/HabitEditorScreen.tsx`: Create/edit habit with name, type, icon, color
- `client/screens/HallOfFameScreen.tsx`: Lifetime stats and calendar with dynamic filters
- `client/components/HabitCard.tsx`: Habit card with timed/boolean variants using shared ICON_MAP
- `client/components/FilterableCalendar.tsx`: Calendar with per-habit colors and boolean habit icons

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
