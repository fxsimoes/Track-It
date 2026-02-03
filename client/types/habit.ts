export type TrackType = "physical" | "flow" | "zen" | "social";
export type HabitType = "timed" | "boolean";

export interface Habit {
  id: string;
  name: string;
  track: TrackType;
  type: HabitType;
  icon: string;
  color: string;
  streak: number;
  totalMinutes: number;
  totalSessions: number;
  lastSessionDate: string | null;
}

export interface Session {
  id: string;
  habitId: string;
  startTime: string;
  endTime: string | null;
  durationSeconds: number;
  completed: boolean;
}

export interface HabitStats {
  totalMinutes: number;
  totalSessions: number;
  bestStreak: number;
  activeDays: number;
}

export const DEFAULT_HABITS: Habit[] = [
  {
    id: "physical",
    name: "Physical Grind",
    track: "physical",
    type: "timed",
    icon: "dumbbell",
    color: "#EC4899",
    streak: 0,
    totalMinutes: 0,
    totalSessions: 0,
    lastSessionDate: null,
  },
  {
    id: "flow",
    name: "Deep Flow",
    track: "flow",
    type: "timed",
    icon: "brain",
    color: "#06B6D4",
    streak: 0,
    totalMinutes: 0,
    totalSessions: 0,
    lastSessionDate: null,
  },
  {
    id: "zen",
    name: "Zen Home",
    track: "zen",
    type: "timed",
    icon: "home",
    color: "#8B5CF6",
    streak: 0,
    totalMinutes: 0,
    totalSessions: 0,
    lastSessionDate: null,
  },
  {
    id: "social",
    name: "Loved Ones",
    track: "social",
    type: "boolean",
    icon: "heart",
    color: "#F97316",
    streak: 0,
    totalMinutes: 0,
    totalSessions: 0,
    lastSessionDate: null,
  },
];
