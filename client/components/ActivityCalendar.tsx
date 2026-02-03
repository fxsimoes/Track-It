import React from "react";
import { StyleSheet, View, Pressable, Dimensions } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Session } from "@/types/habit";
import { BorderRadius, Spacing, Colors } from "@/constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CALENDAR_PADDING = Spacing.md;
const GAP = 4;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - Spacing.lg * 2 - CALENDAR_PADDING * 2 - GAP * 6) / 7);

interface ActivityCalendarProps {
  sessions: Session[];
  accentColor: string;
  selectedDate: string | null;
  onSelectDate: (dateString: string | null) => void;
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
}

interface DayData {
  date: Date;
  dateString: string;
  sessionCount: number;
  totalMinutes: number;
  isCurrentMonth: boolean;
}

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
      sessionCount: 0,
      totalMinutes: 0,
      isCurrentMonth: false,
    });
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    days.push({
      date,
      dateString: date.toDateString(),
      sessionCount: 0,
      totalMinutes: 0,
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
        sessionCount: 0,
        totalMinutes: 0,
        isCurrentMonth: false,
      });
    }
  }

  return days;
}

function getIntensity(sessionCount: number): number {
  if (sessionCount === 0) return 0;
  if (sessionCount === 1) return 0.3;
  if (sessionCount === 2) return 0.5;
  if (sessionCount <= 4) return 0.7;
  return 1;
}

export function ActivityCalendar({
  sessions,
  accentColor,
  selectedDate,
  onSelectDate,
  currentMonth,
  onMonthChange,
}: ActivityCalendarProps) {
  const now = new Date();
  const safeCurrentMonth = currentMonth || now;
  const year = safeCurrentMonth.getFullYear();
  const month = safeCurrentMonth.getMonth();

  const days = getMonthDays(year, month);

  sessions.forEach((session) => {
    const sessionDate = new Date(session.startTime);
    const dayIndex = days.findIndex(
      (d) => d.dateString === sessionDate.toDateString()
    );
    if (dayIndex !== -1) {
      days[dayIndex].sessionCount += 1;
      days[dayIndex].totalMinutes += Math.floor(session.durationSeconds / 60);
    }
  });

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthName = safeCurrentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const filteredSessions = selectedDate
    ? sessions.filter((s) => new Date(s.startTime).toDateString() === selectedDate)
    : sessions.filter((s) => {
        const sessionDate = new Date(s.startTime);
        return sessionDate.getMonth() === month && sessionDate.getFullYear() === year;
      });

  const totalSessions = filteredSessions.length;
  const totalMinutes = filteredSessions.reduce(
    (sum, s) => sum + Math.floor(s.durationSeconds / 60),
    0
  );
  const activeDays = new Set(
    filteredSessions.map((s) => new Date(s.startTime).toDateString())
  ).size;

  const handlePrevMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onMonthChange(new Date(year, month - 1, 1));
    if (onSelectDate) onSelectDate(null);
  };

  const handleNextMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onMonthChange(new Date(year, month + 1, 1));
    if (onSelectDate) onSelectDate(null);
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

  return (
    <Animated.View
      entering={FadeInUp.duration(400).springify()}
      style={styles.container}
    >
      <View style={styles.monthHeader}>
        <Pressable onPress={handlePrevMonth} style={styles.navButton} hitSlop={12}>
          <ChevronLeft size={24} color={Colors.dark.text} />
        </Pressable>
        <ThemedText style={styles.monthTitle}>{monthName}</ThemedText>
        <Pressable onPress={handleNextMonth} style={styles.navButton} hitSlop={12}>
          <ChevronRight size={24} color={Colors.dark.text} />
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
              const intensity = getIntensity(day.sessionCount);

              return (
                <Pressable
                  key={dayIndex}
                  onPress={() => handleDayPress(day)}
                  style={[
                    styles.dayCell,
                    isToday && styles.todayCell,
                    isSelected && { borderColor: accentColor, borderWidth: 2 },
                    {
                      backgroundColor:
                        intensity > 0
                          ? `${accentColor}${Math.round(intensity * 255)
                              .toString(16)
                              .padStart(2, "0")}`
                          : Colors.dark.backgroundSecondary,
                      opacity: day.isCurrentMonth ? 1 : 0.3,
                    },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.dayText,
                      intensity > 0.5 && { color: "#FFFFFF" },
                      isSelected && { fontWeight: "700" },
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

      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <ThemedText style={[styles.summaryValue, { color: accentColor }]}>
            {activeDays}
          </ThemedText>
          <ThemedText style={styles.summaryLabel}>
            {selectedDate ? "Day" : "Active Days"}
          </ThemedText>
        </View>
        <View style={styles.summaryItem}>
          <ThemedText style={[styles.summaryValue, { color: accentColor }]}>
            {totalSessions}
          </ThemedText>
          <ThemedText style={styles.summaryLabel}>Sessions</ThemedText>
        </View>
        <View style={styles.summaryItem}>
          <ThemedText style={[styles.summaryValue, { color: accentColor }]}>
            {totalMinutes}
          </ThemedText>
          <ThemedText style={styles.summaryLabel}>Minutes</ThemedText>
        </View>
      </View>

      {selectedDate ? (
        <Pressable
          onPress={() => onSelectDate(null)}
          style={styles.clearFilterButton}
        >
          <ThemedText style={[styles.clearFilterText, { color: accentColor }]}>
            Clear filter - Show all
          </ThemedText>
        </Pressable>
      ) : null}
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
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.sm,
  },
  navButton: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  weekDaysRow: {
    flexDirection: "row",
    marginBottom: Spacing.sm,
    justifyContent: "space-between",
  },
  weekDayCell: {
    width: CELL_SIZE,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  weekDayText: {
    fontSize: 11,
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
  },
  todayCell: {
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  dayText: {
    fontSize: 13,
    fontWeight: "500",
    color: Colors.dark.textSecondary,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: Spacing.xl,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  summaryLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  clearFilterButton: {
    marginTop: Spacing.md,
    alignItems: "center",
    padding: Spacing.sm,
  },
  clearFilterText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
