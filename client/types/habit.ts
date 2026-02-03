export type TrackType = "physical" | "flow" | "zen";

export interface Habit {
  id: string;
  name: string;
  track: TrackType;
  icon: string;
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
    id: "1",
    name: "Physical Grind",
    track: "physical",
    icon: "dumbbell",
    streak: 0,
    totalMinutes: 0,
    totalSessions: 0,
    lastSessionDate: null,
  },
  {
    id: "2",
    name: "Deep Flow",
    track: "flow",
    icon: "brain",
    streak: 0,
    totalMinutes: 0,
    totalSessions: 0,
    lastSessionDate: null,
  },
  {
    id: "3",
    name: "Zen Home",
    track: "zen",
    icon: "home",
    streak: 0,
    totalMinutes: 0,
    totalSessions: 0,
    lastSessionDate: null,
  },
];
