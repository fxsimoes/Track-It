import React from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Session } from "@/types/habit";
import { BorderRadius, Spacing, Colors } from "@/constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CELL_SIZE = Math.floor((SCREEN_WIDTH - Spacing.lg * 2 - Spacing.xs * 6) / 7);

interface ActivityCalendarProps {
  sessions: Session[];
  accentColor: string;
}

interface DayData {
  date: Date;
  sessionCount: number;
  totalMinutes: number;
}

function getMonthDays(year: number, month: number): DayData[] {
  const days: DayData[] = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const startPadding = firstDay.getDay();
  for (let i = 0; i < startPadding; i++) {
    const padDate = new Date(year, month, -startPadding + i + 1);
    days.push({ date: padDate, sessionCount: 0, totalMinutes: 0 });
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push({ date: new Date(year, month, d), sessionCount: 0, totalMinutes: 0 });
  }

  const endPadding = 7 - (days.length % 7);
  if (endPadding < 7) {
    for (let i = 1; i <= endPadding; i++) {
      days.push({ date: new Date(year, month + 1, i), sessionCount: 0, totalMinutes: 0 });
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

export function ActivityCalendar({ sessions, accentColor }: ActivityCalendarProps) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const days = getMonthDays(year, month);

  sessions.forEach((session) => {
    const sessionDate = new Date(session.startTime);
    const dayIndex = days.findIndex(
      (d) => d.date.toDateString() === sessionDate.toDateString()
    );
    if (dayIndex !== -1) {
      days[dayIndex].sessionCount += 1;
      days[dayIndex].totalMinutes += Math.floor(session.durationSeconds / 60);
    }
  });

  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];
  const monthName = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const totalSessions = sessions.length;
  const totalMinutes = sessions.reduce(
    (sum, s) => sum + Math.floor(s.durationSeconds / 60),
    0
  );
  const activeDays = new Set(sessions.map((s) => new Date(s.startTime).toDateString())).size;

  return (
    <Animated.View
      entering={FadeInUp.duration(400).springify()}
      style={styles.container}
    >
      <ThemedText style={styles.monthTitle}>{monthName}</ThemedText>

      <View style={styles.weekDaysRow}>
        {weekDays.map((day, index) => (
          <View key={index} style={styles.weekDayCell}>
            <ThemedText style={styles.weekDayText}>{day}</ThemedText>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {days.map((day, index) => {
          const isCurrentMonth = day.date.getMonth() === month;
          const isToday = day.date.toDateString() === now.toDateString();
          const intensity = getIntensity(day.sessionCount);

          return (
            <View
              key={index}
              style={[
                styles.dayCell,
                isToday && styles.todayCell,
                {
                  backgroundColor:
                    intensity > 0
                      ? `${accentColor}${Math.round(intensity * 255)
                          .toString(16)
                          .padStart(2, "0")}`
                      : Colors.dark.backgroundSecondary,
                  opacity: isCurrentMonth ? 1 : 0.3,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.dayText,
                  intensity > 0.5 && { color: "#FFFFFF" },
                ]}
              >
                {day.date.getDate()}
              </ThemedText>
            </View>
          );
        })}
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <ThemedText style={[styles.summaryValue, { color: accentColor }]}>
            {activeDays}
          </ThemedText>
          <ThemedText style={styles.summaryLabel}>Active Days</ThemedText>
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
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  weekDaysRow: {
    flexDirection: "row",
    marginBottom: Spacing.sm,
  },
  weekDayCell: {
    width: CELL_SIZE,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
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
    fontSize: 12,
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
});
