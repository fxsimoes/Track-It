# Vibe-First Habit Tracker Design Guidelines

## Brand Identity
**Purpose**: A gamified habit tracker that makes discipline feel exciting through visual energy and active session tracking.

**Aesthetic Direction**: Bold/striking with playful elements - maximum contrast gradients, oversized rounded corners, and satisfying haptic feedback. This is anti-minimalist: vibrant, energetic, and unapologetically fun. The memorable element is the fullscreen "Session Mode" with pulsing circular progress that transforms habit-building into an immersive experience.

**Personality**: High-energy gym coach meets meditation app - motivating without being stressful.

## Navigation Architecture
**Root Navigation**: Tab Bar (2 tabs + floating action button)
- Home (Dashboard with habit cards)
- Stats (Hall of Fame - lifetime totals)
- Floating Action Button: "Start Quick Session" (centered, elevated with glow effect)

**Screen List**:
1. Dashboard - Browse and select habits to track
2. Session Mode (Modal) - Fullscreen active timer with circular progress
3. Hall of Fame - Lifetime stats and achievements

## Screen-by-Screen Specifications

### 1. Dashboard
- **Purpose**: Quick access to all active habits
- **Header**: Custom transparent header
  - Title: "Your Tracks" (left-aligned, bold)
  - Right button: Settings icon
  - No search bar
- **Layout**: 
  - Root: Scrollable vertical list
  - Top inset: headerHeight + 24px
  - Bottom inset: tabBarHeight + 24px
- **Components**:
  - 3 habit cards (one per default track: Physical Grind, Deep Flow, Zen Home)
  - Each card displays: gradient background, track icon, track name, current streak with fire emoji, "Start" button
  - Cards use 32px border radius, occupy 80% screen width, centered
  - Spacing between cards: 16px
- **Empty State**: None (3 default tracks pre-populated)

### 2. Session Mode (Native Modal)
- **Purpose**: Immersive fullscreen timer for active habit tracking
- **Header**: None (fullscreen experience)
- **Layout**:
  - Non-scrollable, centered content
  - Exit button (X) in top-left corner
  - Top inset: insets.top + 24px
  - Bottom inset: insets.bottom + 24px
- **Components**:
  - Circular progress ring (70% screen width, thick stroke)
  - Center: Large timer display (minutes:seconds)
  - Below timer: Track name and session count
  - Bottom: Pause/Resume button (pill-shaped, gradient)
  - Finish button (appears when paused)
  - Background: Animated gradient matching track color
- **Interactions**: Haptic feedback on start/pause/finish

### 3. Hall of Fame (Stats)
- **Purpose**: View lifetime achievements and totals
- **Header**: Custom transparent header
  - Title: "Hall of Fame" (left-aligned, bold)
  - No buttons
- **Layout**:
  - Root: Scrollable vertical content
  - Top inset: headerHeight + 24px
  - Bottom inset: tabBarHeight + 24px
- **Components**:
  - Hero stat cards (2x2 grid): Total Minutes, Total Sessions, Best Streak, Active Days
  - Each card: 48px border radius, gradient background, large number, label text
  - Per-track breakdown section below (list of track names with individual stats)
- **Empty State**: Show 0 values for new users

## Color Palette
**Primary Gradients** (assign to tracks):
- Physical Grind: Indigo (#4F46E5) to Pink (#EC4899)
- Deep Flow: Emerald (#10B981) to Cyan (#06B6D4)
- Zen Home: Purple (#8B5CF6) to Orange (#F97316)

**Base Colors**:
- Background: #0A0A0F (near-black with slight blue tint)
- Surface: #1A1A24 (elevated cards/modals)
- Border: #2A2A38 (subtle outlines)
- Text Primary: #FFFFFF
- Text Secondary: #A0A0B0

**Semantic**:
- Success: #10B981
- Warning: #F59E0B
- Error: #EF4444

## Typography
**Font**: System default (SF Pro for iOS, Roboto for Android)
- Display: 48px, Bold (session timer)
- H1: 32px, Bold (screen titles)
- H2: 24px, Semibold (track names)
- Body: 16px, Regular
- Caption: 14px, Regular (labels, secondary info)

## Visual Design
- **Border Radius**: 32px for cards, 48px for stats cards, 999px for buttons (pill-shaped)
- **Touchable Feedback**: Scale down to 0.95 on press, gradient intensity increases
- **Drop Shadows**: Floating action button only
  - shadowOffset: {width: 0, height: 4}
  - shadowOpacity: 0.4
  - shadowRadius: 12 (glowing effect)
- **Icons**: Lucide-react-native, 24px default size
- **Animations**: Use Moti/Reanimated for all transitions (card press, timer pulse, tab switches)

## Assets to Generate

**Required**:
1. **icon.png** - App icon featuring circular timer motif with gradient overlay
2. **splash-icon.png** - Simplified version of app icon for launch screen
3. **empty-stats.png** - Illustration for Hall of Fame when no sessions recorded yet (trophy with "0" badge)

**Track Icons** (use Lucide icons, no custom assets):
- Physical Grind: Dumbbell icon
- Deep Flow: Brain icon  
- Zen Home: Home icon

**Additional**:
4. **streak-fire-1.png** - Subtle orange flame (1-3 day streak)
5. **streak-fire-2.png** - Bright orange-red flame (4-7 day streak)
6. **streak-fire-3.png** - Intense red-purple flame (8+ day streak)

All fire assets used inline with streak count on habit cards.