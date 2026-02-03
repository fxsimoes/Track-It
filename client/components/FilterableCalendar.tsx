import React from "react";
import { StyleSheet, View, Pressable, Dimensions } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { ChevronLeft, ChevronRight, Heart, Dumbbell, Brain, Home, Star, Sparkles, Zap, Sun, Moon, Coffee, Book, Music, Palette, Target, Award, Flag, Flame, Clock, Users, Smile, type LucideIcon } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { SquarePieDay } from "@/components/SquarePieDay";
import { Session, Habit } from "@/types/habit";
import { BorderRadius, Spacing, Colors } from "@/constants/theme";
import { useThemeContext } from "@/context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CALENDAR_PADDING = Spacing.md;
const GAP = 3;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - Spacing.lg * 2 - CALENDAR_PADDING * 2 - GAP * 6) / 7);
const BOOL_ICON_SIZE = 10;

type FilterType = "all" | string;

interface FilterableCalendarProps {
  sessions: Session[];
  habits: Habit[];
  activeFilter: FilterType;
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
}

interface DayData {
  date: Date;
  dateString: string;
  habitMinutes: Record<string, number>;
  booleanHabits: string[];
  isCurrentMonth: boolean;
}

const ICON_MAP: Record<string, LucideIcon> = {
  heart: Heart,
  dumbbell: Dumbbell,
  brain: Brain,
  home: Home,
  star: Star,
  sparkles: Sparkles,
  zap: Zap,
  sun: Sun,
  moon: Moon,
  coffee: Coffee,
  book: Book,
  music: Music,
  palette: Palette,
  target: Target,
  award: Award,
  flag: Flag,
  flame: Flame,
  clock: Clock,
  users: Users,
  smile: Smile,
};

function getMonthDays(year: number, month: number): DayData[] {
  const days: DayData[] = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const startPadding = firstDay.getDay();
  for (let i = 0; i < startPadding; i++) {
    const padDate = new Date(year, month, -startPadding + i + 1);
    days.push({
      date: padDate,
      dateString: padDate.toDateString(),
      habitMinutes: {},
      booleanHabits: [],
      isCurrentMonth: false,
    });
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    days.push({
      date,
      dateString: date.toDateString(),
      habitMinutes: {},
      booleanHabits: [],
      isCurrentMonth: true,
    });
  }

  const endPadding = 7 - (days.length % 7);
  if (endPadding < 7) {
    for (let i = 1; i <= endPadding; i++) {
      const padDate = new Date(year, month + 1, i);
      days.push({
        date: padDate,
        dateString: padDate.toDateString(),
        habitMinutes: {},
        booleanHabits: [],
        isCurrentMonth: false,
      });
    }
  }

  return days;
}

export function FilterableCalendar({
  sessions,
  habits,
  activeFilter,
  selectedDate,
  onSelectDate,
  currentMonth,
  onMonthChange,
}: FilterableCalendarProps) {
  const { getHabitColor } = useThemeContext();

  const now = new Date();
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const booleanHabitIds = new Set(
    habits.filter((h) => h.type === "boolean").map((h) => h.id)
  );

  const days = getMonthDays(year, month);

  sessions.forEach((session) => {
    const sessionDate = new Date(session.startTime);
    const dayIndex = days.findIndex(
      (d) => d.dateString === sessionDate.toDateString()
    );
    if (dayIndex !== -1) {
      const habitId = session.habitId;
      if (booleanHabitIds.has(habitId)) {
        if (!days[dayIndex].booleanHabits.includes(habitId)) {
          days[dayIndex].booleanHabits.push(habitId);
        }
      } else {
        const minutes = Math.floor((session.durationSeconds || 0) / 60);
        days[dayIndex].habitMinutes[habitId] = (days[dayIndex].habitMinutes[habitId] || 0) + minutes;
      }
    }
  });

  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];
  const monthName = currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const monthSessions = sessions.filter((s) => {
    const sessionDate = new Date(s.startTime);
    return sessionDate.getMonth() === month && sessionDate.getFullYear() === year;
  });

  const totalSessions = monthSessions.length;
  const totalMinutes = monthSessions.reduce(
    (sum, s) => sum + Math.floor((s.durationSeconds || 0) / 60),
    0
  );
  const activeDays = new Set(
    monthSessions.map((s) => new Date(s.startTime).toDateString())
  ).size;

  const handlePrevMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onMonthChange(new Date(year, month - 1, 1));
    onSelectDate(null);
  };

  const handleNextMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onMonthChange(new Date(year, month + 1, 1));
    onSelectDate(null);
  };

  const handleDayPress = (day: DayData) => {
    if (!day.isCurrentMonth) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (selectedDate === day.dateString) {
      onSelectDate(null);
    } else {
      onSelectDate(day.dateString);
    }
  };

  const rows: DayData[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    rows.push(days.slice(i, i + 7));
  }

  const getDayData = (day: DayData): { bgColor: string; segments: { habitId: string; minutes: number; color: string }[] } => {
    if (!day.isCurrentMonth) {
      return { bgColor: "transparent", segments: [] };
    }

    const entries = Object.entries(day.habitMinutes).filter(([_, mins]) => mins > 0);
    
    if (entries.length === 0) {
      return { bgColor: Colors.dark.backgroundSecondary, segments: [] };
    }

    if (activeFilter !== "all") {
      const minutes = day.habitMinutes[activeFilter] || 0;
      if (minutes === 0) {
        return { bgColor: Colors.dark.backgroundSecondary, segments: [] };
      }
      const color = getHabitColor(activeFilter);
      const intensity = Math.min(minutes / 60, 1);
      return { 
        bgColor: `${color}${Math.round(intensity * 200 + 55).toString(16).padStart(2, "0")}`,
        segments: [],
      };
    }

    if (entries.length === 1) {
      const [habitId] = entries[0];
      return { bgColor: getHabitColor(habitId), segments: [] };
    }

    const segments = entries.map(([habitId, minutes]) => ({
      habitId,
      minutes,
      color: getHabitColor(habitId),
    }));

    return { bgColor: "transparent", segments };
  };

  const renderBooleanIcons = (day: DayData) => {
    if (!day.isCurrentMonth || day.booleanHabits.length === 0) return null;
    
    const iconsToShow = day.booleanHabits.slice(0, 3);
    
    return (
      <View style={styles.booleanIconsContainer}>
        {iconsToShow.map((habitId) => {
          const habit = habits.find((h) => h.id === habitId);
          if (!habit) return null;
          const IconComponent = ICON_MAP[habit.icon] || Heart;
          const color = getHabitColor(habitId);
          return (
            <View key={habitId} style={[styles.booleanIconWrapper, { backgroundColor: color }]}>
              <IconComponent size={BOOL_ICON_SIZE - 4} color="#FFFFFF" strokeWidth={2.5} />
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <Animated.View
      entering={FadeInUp.duration(400).springify()}
      style={styles.container}
    >
      <View style={styles.monthHeader}>
        <Pressable onPress={handlePrevMonth} style={styles.navButton} hitSlop={12}>
          <ChevronLeft size={22} color={Colors.dark.text} />
        </Pressable>
        <ThemedText style={styles.monthTitle}>{monthName}</ThemedText>
        <Pressable onPress={handleNextMonth} style={styles.navButton} hitSlop={12}>
          <ChevronRight size={22} color={Colors.dark.text} />
        </Pressable>
      </View>

      <View style={styles.weekDaysRow}>
        {weekDays.map((day, index) => (
          <View key={index} style={styles.weekDayCell}>
            <ThemedText style={styles.weekDayText}>{day}</ThemedText>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.weekRow}>
            {row.map((day, dayIndex) => {
              const isToday = day.dateString === now.toDateString();
              const isSelected = selectedDate === day.dateString;
              const { bgColor, segments } = getDayData(day);
              const showPie = segments.length > 1;

              return (
                <Pressable
                  key={dayIndex}
                  onPress={() => handleDayPress(day)}
                  style={[
                    styles.dayCell,
                    isToday && styles.todayCell,
                    isSelected && styles.selectedCell,
                    {
                      backgroundColor: showPie ? "transparent" : bgColor,
                      opacity: day.isCurrentMonth ? 1 : 0.2,
                    },
                  ]}
                >
                  {showPie ? (
                    <SquarePieDay size={CELL_SIZE - 2} segments={segments} />
                  ) : null}
                  {renderBooleanIcons(day)}
                  <ThemedText
                    style={[
                      styles.dayText,
                      (bgColor !== Colors.dark.backgroundSecondary && 
                       bgColor !== "transparent") || showPie
                        ? { color: "#FFFFFF" }
                        : null,
                    ]}
                  >
                    {day.date.getDate()}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <ThemedText style={styles.statValue}>{activeDays}</ThemedText>
          <ThemedText style={styles.statLabel}>Days</ThemedText>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <ThemedText style={styles.statValue}>{totalSessions}</ThemedText>
          <ThemedText style={styles.statLabel}>Sessions</ThemedText>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <ThemedText style={styles.statValue}>{totalMinutes}</ThemedText>
          <ThemedText style={styles.statLabel}>Minutes</ThemedText>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: CALENDAR_PADDING,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  navButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  monthTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  weekDaysRow: {
    flexDirection: "row",
    marginBottom: Spacing.xs,
    justifyContent: "space-between",
  },
  weekDayCell: {
    width: CELL_SIZE,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  weekDayText: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  grid: {
    gap: GAP,
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dayCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  todayCell: {
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  selectedCell: {
    borderWidth: 2,
    borderColor: "#22C55E",
  },
  dayText: {
    fontSize: 12,
    fontWeight: "500",
    color: Colors.dark.textSecondary,
    zIndex: 1,
  },
  booleanIconsContainer: {
    position: "absolute",
    top: 2,
    left: 2,
    flexDirection: "row",
    gap: 1,
    zIndex: 2,
  },
  booleanIconWrapper: {
    width: BOOL_ICON_SIZE,
    height: BOOL_ICON_SIZE,
    borderRadius: BOOL_ICON_SIZE / 2,
    justifyContent: "center",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  statBox: {
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  statLabel: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.dark.border,
  },
});
