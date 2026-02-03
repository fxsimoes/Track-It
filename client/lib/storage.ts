import AsyncStorage from "@react-native-async-storage/async-storage";
import { Habit, Session, HabitStats, DEFAULT_HABITS } from "@/types/habit";

const HABITS_KEY = "habits";
const SESSIONS_KEY = "sessions";
const STATS_KEY = "stats";

export async function getHabits(): Promise<Habit[]> {
  try {
    const data = await AsyncStorage.getItem(HABITS_KEY);
    if (data) {
      return JSON.parse(data);
    }
    await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(DEFAULT_HABITS));
    return DEFAULT_HABITS;
  } catch (error) {
    console.error("Error getting habits:", error);
    return DEFAULT_HABITS;
  }
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  try {
    await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
  } catch (error) {
    console.error("Error saving habits:", error);
  }
}

export async function updateHabit(updatedHabit: Habit): Promise<void> {
  const habits = await getHabits();
  const index = habits.findIndex((h) => h.id === updatedHabit.id);
  if (index !== -1) {
    habits[index] = updatedHabit;
    await saveHabits(habits);
  }
}

export async function getSessions(): Promise<Session[]> {
  try {
    const data = await AsyncStorage.getItem(SESSIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting sessions:", error);
    return [];
  }
}

export async function saveSession(session: Session): Promise<void> {
  try {
    const sessions = await getSessions();
    sessions.push(session);
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch (error) {
    console.error("Error saving session:", error);
  }
}

export async function getStats(): Promise<HabitStats> {
  try {
    const data = await AsyncStorage.getItem(STATS_KEY);
    if (data) {
      return JSON.parse(data);
    }
    const defaultStats: HabitStats = {
      totalMinutes: 0,
      totalSessions: 0,
      bestStreak: 0,
      activeDays: 0,
    };
    return defaultStats;
  } catch (error) {
    console.error("Error getting stats:", error);
    return {
      totalMinutes: 0,
      totalSessions: 0,
      bestStreak: 0,
      activeDays: 0,
    };
  }
}

export async function updateStats(newSession: Session): Promise<HabitStats> {
  const stats = await getStats();
  const habits = await getHabits();

  stats.totalMinutes += Math.floor(newSession.durationSeconds / 60);
  stats.totalSessions += 1;

  const maxStreak = Math.max(...habits.map((h) => h.streak));
  if (maxStreak > stats.bestStreak) {
    stats.bestStreak = maxStreak;
  }

  const sessions = await getSessions();
  const uniqueDays = new Set(
    sessions.map((s) => new Date(s.startTime).toDateString())
  );
  stats.activeDays = uniqueDays.size;

  await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
  return stats;
}

export function isToday(dateString: string | null): boolean {
  if (!dateString) return false;
  const date = new Date(dateString);
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

export function isYesterday(dateString: string | null): boolean {
  if (!dateString) return false;
  const date = new Date(dateString);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return date.toDateString() === yesterday.toDateString();
}

export function calculateStreak(habit: Habit): number {
  if (isToday(habit.lastSessionDate)) {
    return habit.streak;
  }
  if (isYesterday(habit.lastSessionDate)) {
    return habit.streak;
  }
  return 0;
}
