import AsyncStorage from "@react-native-async-storage/async-storage";
import { Habit, Session, HabitStats, DEFAULT_HABITS, TrackType } from "@/types/habit";

const HABITS_KEY = "habits";
const SESSIONS_KEY = "sessions";
const STATS_KEY = "stats";
const INITIALIZED_KEY = "initialized_with_dummy_v2";

function generateDummyData(): { sessions: Session[]; habits: Habit[]; stats: HabitStats } {
  const sessions: Session[] = [];
  const now = new Date();

  const habitData = [
    { id: "physical", track: "physical" as TrackType },
    { id: "flow", track: "flow" as TrackType },
    { id: "zen", track: "zen" as TrackType },
  ];

  const habitStats: Record<string, { totalMinutes: number; totalSessions: number }> = {
    physical: { totalMinutes: 0, totalSessions: 0 },
    flow: { totalMinutes: 0, totalSessions: 0 },
    zen: { totalMinutes: 0, totalSessions: 0 },
    social: { totalMinutes: 0, totalSessions: 0 },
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
      id: "physical",
      name: "Physical Grind",
      icon: "dumbbell",
      track: "physical",
      type: "timed",
      color: "#EC4899",
      totalMinutes: habitStats["physical"].totalMinutes,
      totalSessions: habitStats["physical"].totalSessions,
      streak: Math.floor(Math.random() * 7) + 1,
      lastSessionDate: now.toISOString(),
    },
    {
      id: "flow",
      name: "Deep Flow",
      icon: "brain",
      track: "flow",
      type: "timed",
      color: "#06B6D4",
      totalMinutes: habitStats["flow"].totalMinutes,
      totalSessions: habitStats["flow"].totalSessions,
      streak: Math.floor(Math.random() * 5) + 1,
      lastSessionDate: now.toISOString(),
    },
    {
      id: "zen",
      name: "Zen Home",
      icon: "home",
      track: "zen",
      type: "timed",
      color: "#8B5CF6",
      totalMinutes: habitStats["zen"].totalMinutes,
      totalSessions: habitStats["zen"].totalSessions,
      streak: Math.floor(Math.random() * 3) + 1,
      lastSessionDate: now.toISOString(),
    },
    {
      id: "social",
      name: "Loved Ones",
      icon: "heart",
      track: "social",
      type: "boolean",
      color: "#F97316",
      totalMinutes: 0,
      totalSessions: 0,
      streak: 0,
      lastSessionDate: null,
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
      const habits = JSON.parse(data) as Habit[];
      const hasAllHabits = DEFAULT_HABITS.every((dh) =>
        habits.some((h) => h.id === dh.id)
      );
      if (!hasAllHabits) {
        const missingHabits = DEFAULT_HABITS.filter(
          (dh) => !habits.some((h) => h.id === dh.id)
        );
        const updatedHabits = [...habits, ...missingHabits];
        await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(updatedHabits));
        return updatedHabits;
      }
      return habits;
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

export async function removeSession(sessionId: string): Promise<void> {
  try {
    const sessions = await getSessions();
    const filtered = sessions.filter((s) => s.id !== sessionId);
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error removing session:", error);
  }
}

export async function removeTodayBooleanSession(habitId: string): Promise<Session | null> {
  try {
    const sessions = await getSessions();
    const todaySession = sessions.find(
      (s) => s.habitId === habitId && isToday(s.startTime) && s.durationSeconds === 0
    );
    if (todaySession) {
      const filtered = sessions.filter((s) => s.id !== todaySession.id);
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(filtered));
      return todaySession;
    }
    return null;
  } catch (error) {
    console.error("Error removing boolean session:", error);
    return null;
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

export async function updateStats(newSession: Session): Promise<void> {
  try {
    const stats = await getStats();
    const sessions = await getSessions();

    const durationMinutes = Math.floor((newSession.durationSeconds || 0) / 60);
    stats.totalMinutes += durationMinutes;
    stats.totalSessions += 1;

    const activeDays = new Set(
      sessions.map((s) => new Date(s.startTime).toDateString())
    );
    activeDays.add(new Date(newSession.startTime).toDateString());
    stats.activeDays = activeDays.size;

    const habits = await getHabits();
    const maxStreak = Math.max(...habits.map((h) => h.streak));
    if (maxStreak > stats.bestStreak) {
      stats.bestStreak = maxStreak;
    }

    await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (error) {
    console.error("Error updating stats:", error);
  }
}

export function isToday(dateString: string): boolean {
  const date = new Date(dateString);
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

export function isYesterday(dateString: string): boolean {
  const date = new Date(dateString);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  );
}

export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([HABITS_KEY, SESSIONS_KEY, STATS_KEY, INITIALIZED_KEY]);
  } catch (error) {
    console.error("Error clearing data:", error);
  }
}
