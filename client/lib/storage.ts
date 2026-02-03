import AsyncStorage from "@react-native-async-storage/async-storage";
import { Habit, Session, HabitStats, DEFAULT_HABITS } from "@/types/habit";

const HABITS_KEY = "habits";
const SESSIONS_KEY = "sessions";
const STATS_KEY = "stats";
const INITIALIZED_KEY = "initialized_with_dummy";

function generateDummyData(): { sessions: Session[]; habits: Habit[]; stats: HabitStats } {
  const sessions: Session[] = [];
  const now = new Date();

  const habitData = [
    { id: "1", track: "physical" },
    { id: "2", track: "flow" },
    { id: "3", track: "zen" },
  ];

  const habitStats: Record<string, { totalMinutes: number; totalSessions: number }> = {
    "1": { totalMinutes: 0, totalSessions: 0 },
    "2": { totalMinutes: 0, totalSessions: 0 },
    "3": { totalMinutes: 0, totalSessions: 0 },
  };

  const activeDaysSet = new Set<string>();

  for (let monthsAgo = 0; monthsAgo < 6; monthsAgo++) {
    const daysInMonth = monthsAgo === 0 ? now.getDate() : 28;
    const sessionsThisMonth = Math.floor(Math.random() * 15) + 8;

    for (let s = 0; s < sessionsThisMonth; s++) {
      const habitIndex = Math.floor(Math.random() * 3);
      const habit = habitData[habitIndex];
      const day = Math.floor(Math.random() * daysInMonth) + 1;
      const hour = Math.floor(Math.random() * 12) + 7;
      const minute = Math.floor(Math.random() * 60);
      const durationMinutes = Math.floor(Math.random() * 45) + 15;
      const durationSeconds = durationMinutes * 60;

      const sessionDate = new Date(
        now.getFullYear(),
        now.getMonth() - monthsAgo,
        day,
        hour,
        minute
      );

      if (sessionDate > now) continue;

      const endDate = new Date(sessionDate.getTime() + durationSeconds * 1000);

      const session: Session = {
        id: `dummy-${monthsAgo}-${s}-${Math.random().toString(36).substr(2, 9)}`,
        habitId: habit.id,
        startTime: sessionDate.toISOString(),
        endTime: endDate.toISOString(),
        durationSeconds,
        completed: true,
      };

      sessions.push(session);
      habitStats[habit.id].totalMinutes += durationMinutes;
      habitStats[habit.id].totalSessions += 1;
      activeDaysSet.add(sessionDate.toDateString());
    }
  }

  for (let yearsAgo = 1; yearsAgo <= 2; yearsAgo++) {
    for (let month = 0; month < 12; month++) {
      const sessionsThisMonth = Math.floor(Math.random() * 10) + 3;

      for (let s = 0; s < sessionsThisMonth; s++) {
        const habitIndex = Math.floor(Math.random() * 3);
        const habit = habitData[habitIndex];
        const day = Math.floor(Math.random() * 28) + 1;
        const hour = Math.floor(Math.random() * 12) + 7;
        const minute = Math.floor(Math.random() * 60);
        const durationMinutes = Math.floor(Math.random() * 45) + 15;
        const durationSeconds = durationMinutes * 60;

        const sessionDate = new Date(
          now.getFullYear() - yearsAgo,
          month,
          day,
          hour,
          minute
        );

        const endDate = new Date(sessionDate.getTime() + durationSeconds * 1000);

        const session: Session = {
          id: `dummy-year-${yearsAgo}-${month}-${s}-${Math.random().toString(36).substr(2, 9)}`,
          habitId: habit.id,
          startTime: sessionDate.toISOString(),
          endTime: endDate.toISOString(),
          durationSeconds,
          completed: true,
        };

        sessions.push(session);
        habitStats[habit.id].totalMinutes += durationMinutes;
        habitStats[habit.id].totalSessions += 1;
        activeDaysSet.add(sessionDate.toDateString());
      }
    }
  }

  const habits: Habit[] = [
    {
      id: "1",
      name: "Physical Grind",
      icon: "dumbbell",
      track: "physical",
      totalMinutes: habitStats["1"].totalMinutes,
      totalSessions: habitStats["1"].totalSessions,
      streak: Math.floor(Math.random() * 7) + 1,
      lastSessionDate: now.toISOString(),
    },
    {
      id: "2",
      name: "Deep Flow",
      icon: "brain",
      track: "flow",
      totalMinutes: habitStats["2"].totalMinutes,
      totalSessions: habitStats["2"].totalSessions,
      streak: Math.floor(Math.random() * 5) + 1,
      lastSessionDate: now.toISOString(),
    },
    {
      id: "3",
      name: "Zen Home",
      icon: "home",
      track: "zen",
      totalMinutes: habitStats["3"].totalMinutes,
      totalSessions: habitStats["3"].totalSessions,
      streak: Math.floor(Math.random() * 3) + 1,
      lastSessionDate: now.toISOString(),
    },
  ];

  const totalMinutes = Object.values(habitStats).reduce(
    (sum, h) => sum + h.totalMinutes,
    0
  );
  const totalSessions = Object.values(habitStats).reduce(
    (sum, h) => sum + h.totalSessions,
    0
  );

  const stats: HabitStats = {
    totalMinutes,
    totalSessions,
    bestStreak: Math.floor(Math.random() * 15) + 5,
    activeDays: activeDaysSet.size,
  };

  return { sessions, habits, stats };
}

export async function initializeWithDummyData(): Promise<void> {
  try {
    const initialized = await AsyncStorage.getItem(INITIALIZED_KEY);
    if (initialized === "true") return;

    const { sessions, habits, stats } = generateDummyData();

    await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
    await AsyncStorage.setItem(INITIALIZED_KEY, "true");
  } catch (error) {
    console.error("Error initializing with dummy data:", error);
  }
}

export async function getHabits(): Promise<Habit[]> {
  try {
    await initializeWithDummyData();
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
    await initializeWithDummyData();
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
    await initializeWithDummyData();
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

export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([HABITS_KEY, SESSIONS_KEY, STATS_KEY, INITIALIZED_KEY]);
  } catch (error) {
    console.error("Error clearing data:", error);
  }
}
