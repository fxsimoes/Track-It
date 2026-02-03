import React, { useState } from "react";
import { StyleSheet, View, Pressable, Dimensions, ScrollView } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { ChevronLeft, ChevronRight, Dumbbell, Brain, Home, Calendar } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Session, Habit, TrackType } from "@/types/habit";
import { BorderRadius, Spacing, Colors, Gradients } from "@/constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CALENDAR_PADDING = Spacing.md;
const GAP = 3;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - Spacing.lg * 2 - CALENDAR_PADDING * 2 - GAP * 6) / 7);

interface UnifiedCalendarProps {
  sessions: Session[];
  habits: Habit[];
}

interface DayData {
  date: Date;
  dateString: string;
  tracks: {
    physical: number;
    flow: number;
    zen: number;
  };
  isCurrentMonth: boolean;
}

type FilterType = "all" | "physical" | "flow" | "zen";

function getTrackColor(track: TrackType): string {
  switch (track) {
    case "physical":
      return Gradients.physicalGrind[1];
    case "flow":
      return Gradients.deepFlow[1];
    case "zen":
      return Gradients.zenHome[1];
  }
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
      tracks: { physical: 0, flow: 0, zen: 0 },
      isCurrentMonth: false,
    });
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    days.push({
      date,
      dateString: date.toDateString(),
      tracks: { physical: 0, flow: 0, zen: 0 },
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
        tracks: { physical: 0, flow: 0, zen: 0 },
        isCurrentMonth: false,
      });
    }
  }

  return days;
}

export function UnifiedCalendar({ sessions, habits }: UnifiedCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const now = new Date();
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const days = getMonthDays(year, month);

  const habitTrackMap: Record<string, TrackType> = {};
  habits.forEach((h) => {
    habitTrackMap[h.id] = h.track;
  });

  sessions.forEach((session) => {
    const sessionDate = new Date(session.startTime);
    const dayIndex = days.findIndex(
      (d) => d.dateString === sessionDate.toDateString()
    );
    if (dayIndex !== -1) {
      const track = habitTrackMap[session.habitId];
      if (track) {
        days[dayIndex].tracks[track] += 1;
      }
    }
  });

  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];
  const monthName = currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const filteredSessions = sessions.filter((s) => {
    const sessionDate = new Date(s.startTime);
    const inMonth = sessionDate.getMonth() === month && sessionDate.getFullYear() === year;
    const matchesDate = selectedDate ? sessionDate.toDateString() === selectedDate : true;
    const track = habitTrackMap[s.habitId];
    const matchesFilter = activeFilter === "all" || track === activeFilter;
    return inMonth && matchesDate && matchesFilter;
  });

  const totalSessions = filteredSessions.length;
  const totalMinutes = filteredSessions.reduce(
    (sum, s) => sum + Math.floor((s.durationSeconds || 0) / 60),
    0
  );
  const activeDays = new Set(
    filteredSessions.map((s) => new Date(s.startTime).toDateString())
  ).size;

  const handlePrevMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMonth(new Date(year, month - 1, 1));
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMonth(new Date(year, month + 1, 1));
    setSelectedDate(null);
  };

  const handleDayPress = (day: DayData) => {
    if (!day.isCurrentMonth) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (selectedDate === day.dateString) {
      setSelectedDate(null);
    } else {
      setSelectedDate(day.dateString);
    }
  };

  const handleFilterPress = (filter: FilterType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveFilter(filter);
  };

  const rows: DayData[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    rows.push(days.slice(i, i + 7));
  }

  const getDayBackground = (day: DayData): string => {
    if (!day.isCurrentMonth) return "transparent";
    
    const { physical, flow, zen } = day.tracks;
    const total = physical + flow + zen;
    
    if (total === 0) return Colors.dark.backgroundSecondary;
    
    if (activeFilter !== "all") {
      const count = day.tracks[activeFilter];
      if (count === 0) return Colors.dark.backgroundSecondary;
      const intensity = Math.min(count / 3, 1);
      const color = getTrackColor(activeFilter);
      return `${color}${Math.round(intensity * 200 + 55).toString(16).padStart(2, "0")}`;
    }

    if (physical > 0 && flow === 0 && zen === 0) {
      return Gradients.physicalGrind[1];
    }
    if (flow > 0 && physical === 0 && zen === 0) {
      return Gradients.deepFlow[1];
    }
    if (zen > 0 && physical === 0 && flow === 0) {
      return Gradients.zenHome[1];
    }

    return "#FFFFFF";
  };

  const getDayIndicators = (day: DayData): TrackType[] => {
    const indicators: TrackType[] = [];
    if (activeFilter !== "all") return indicators;
    
    const { physical, flow, zen } = day.tracks;
    const total = physical + flow + zen;
    
    if (total > 0) {
      const hasMultiple = [physical, flow, zen].filter(Boolean).length > 1;
      if (hasMultiple) {
        if (physical > 0) indicators.push("physical");
        if (flow > 0) indicators.push("flow");
        if (zen > 0) indicators.push("zen");
      }
    }
    return indicators;
  };

  const filters: { key: FilterType; label: string; color: string; icon: React.ReactNode }[] = [
    { key: "all", label: "All", color: "#FFFFFF", icon: <Calendar size={14} color="#FFFFFF" /> },
    { key: "physical", label: "Fitness", color: Gradients.physicalGrind[1], icon: <Dumbbell size={14} color="#FFFFFF" /> },
    { key: "flow", label: "Focus", color: Gradients.deepFlow[1], icon: <Brain size={14} color="#FFFFFF" /> },
    { key: "zen", label: "Home", color: Gradients.zenHome[1], icon: <Home size={14} color="#FFFFFF" /> },
  ];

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

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {filters.map((filter) => (
          <Pressable
            key={filter.key}
            onPress={() => handleFilterPress(filter.key)}
            style={[
              styles.filterButton,
              activeFilter === filter.key && { backgroundColor: filter.color },
            ]}
          >
            {filter.icon}
            <ThemedText style={[
              styles.filterText,
              activeFilter === filter.key && styles.filterTextActive,
            ]}>
              {filter.label}
            </ThemedText>
          </Pressable>
        ))}
      </ScrollView>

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
              const bgColor = getDayBackground(day);
              const indicators = getDayIndicators(day);

              return (
                <Pressable
                  key={dayIndex}
                  onPress={() => handleDayPress(day)}
                  style={[
                    styles.dayCell,
                    isToday && styles.todayCell,
                    isSelected && styles.selectedCell,
                    {
                      backgroundColor: bgColor,
                      opacity: day.isCurrentMonth ? 1 : 0.2,
                    },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.dayText,
                      bgColor !== Colors.dark.backgroundSecondary && 
                      bgColor !== "transparent" && 
                      { color: "#FFFFFF" },
                    ]}
                  >
                    {day.date.getDate()}
                  </ThemedText>
                  {indicators.length > 0 ? (
                    <View style={styles.indicatorRow}>
                      {indicators.map((track, i) => (
                        <View
                          key={i}
                          style={[styles.indicator, { backgroundColor: getTrackColor(track) }]}
                        />
                      ))}
                    </View>
                  ) : null}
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

      {selectedDate ? (
        <Pressable
          onPress={() => setSelectedDate(null)}
          style={styles.clearButton}
        >
          <ThemedText style={styles.clearText}>
            Clear date filter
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
  filterRow: {
    flexDirection: "row",
    gap: Spacing.xs,
    paddingBottom: Spacing.md,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  filterTextActive: {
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
  },
  indicatorRow: {
    position: "absolute",
    bottom: 2,
    flexDirection: "row",
    gap: 2,
  },
  indicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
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
  clearButton: {
    marginTop: Spacing.md,
    alignItems: "center",
    padding: Spacing.sm,
  },
  clearText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#22C55E",
  },
});
