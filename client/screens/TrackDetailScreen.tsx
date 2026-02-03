import React, { useState, useCallback } from "react";
import { StyleSheet, View, ScrollView, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useFocusEffect, useRoute, RouteProp } from "@react-navigation/native";
import { Dumbbell, Brain, Home } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { ActivityCalendar } from "@/components/ActivityCalendar";
import { Habit, Session, TrackType } from "@/types/habit";
import { getHabits, getSessions } from "@/lib/storage";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { useThemeContext } from "@/context/ThemeContext";

type TrackDetailRouteProp = RouteProp<RootStackParamList, "TrackDetail">;

function getIcon(icon: string, size: number = 32, color: string = "#FFFFFF") {
  switch (icon) {
    case "dumbbell":
      return <Dumbbell size={size} color={color} strokeWidth={2} />;
    case "brain":
      return <Brain size={size} color={color} strokeWidth={2} />;
    case "home":
      return <Home size={size} color={color} strokeWidth={2} />;
    default:
      return <Dumbbell size={size} color={color} strokeWidth={2} />;
  }
}

export default function TrackDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<TrackDetailRouteProp>();
  const { habitId } = route.params;
  const { getTrackPrimaryColor } = useThemeContext();

  const [habit, setHabit] = useState<Habit | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const loadData = useCallback(async () => {
    const [habitsData, sessionsData] = await Promise.all([
      getHabits(),
      getSessions(),
    ]);
    const foundHabit = habitsData.find((h) => h.id === habitId);
    setHabit(foundHabit || null);
    setSessions(sessionsData.filter((s) => s.habitId === habitId));
  }, [habitId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (!habit) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}>
        <ThemedText style={styles.loadingText}>Loading...</ThemedText>
      </View>
    );
  }

  const accentColor = getTrackPrimaryColor(habit.track);

  const displayedSessions = selectedDate
    ? sessions.filter((s) => new Date(s.startTime).toDateString() === selectedDate)
    : sessions.filter((s) => {
        const sessionDate = new Date(s.startTime);
        return (
          sessionDate.getMonth() === currentMonth.getMonth() &&
          sessionDate.getFullYear() === currentMonth.getFullYear()
        );
      });

  const sortedSessions = [...displayedSessions].sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs}s`;
    if (secs === 0) return `${mins}m`;
    return `${mins}m ${secs}s`;
  };

  const formatTime = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.dark.text}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <Animated.View
        entering={FadeInDown.duration(400).springify()}
        style={styles.header}
      >
        <View style={[styles.iconContainer, { backgroundColor: accentColor }]}>
          {getIcon(habit.icon, 28)}
        </View>
        <View style={styles.headerInfo}>
          <ThemedText style={styles.habitName}>{habit.name}</ThemedText>
          <ThemedText style={styles.habitStats}>
            {habit.totalSessions} sessions · {habit.totalMinutes} total minutes
          </ThemedText>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(100).duration(400).springify()}
        style={styles.statsRow}
      >
        <View style={[styles.statCard, { backgroundColor: accentColor + "30" }]}>
          <ThemedText style={styles.statValue}>{habit.streak}</ThemedText>
          <ThemedText style={styles.statLabel}>Current Streak</ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: accentColor + "30" }]}>
          <ThemedText style={styles.statValue}>{habit.totalSessions}</ThemedText>
          <ThemedText style={styles.statLabel}>Total Sessions</ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: accentColor + "30" }]}>
          <ThemedText style={styles.statValue}>{habit.totalMinutes}</ThemedText>
          <ThemedText style={styles.statLabel}>Total Minutes</ThemedText>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(200).duration(400).springify()}
        style={styles.calendarSection}
      >
        <ThemedText style={styles.sectionTitle}>Activity</ThemedText>
        <ActivityCalendar
          sessions={sessions}
          accentColor={accentColor}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          currentMonth={currentMonth}
          onMonthChange={setCurrentMonth}
        />
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(300).duration(400).springify()}
        style={styles.sessionsSection}
      >
        <ThemedText style={styles.sectionTitle}>
          {selectedDate ? "Sessions on this day" : "Recent Sessions"}
        </ThemedText>
        {sortedSessions.length === 0 ? (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyText}>
              {selectedDate ? "No sessions on this day" : "No sessions this month"}
            </ThemedText>
          </View>
        ) : (
          <View style={styles.sessionsList}>
            {sortedSessions.slice(0, 10).map((session, index) => (
              <Animated.View
                key={session.id}
                entering={FadeInDown.delay(350 + index * 50).duration(300)}
                style={styles.sessionItem}
              >
                <View style={[styles.sessionDot, { backgroundColor: accentColor }]} />
                <View style={styles.sessionInfo}>
                  <ThemedText style={styles.sessionDate}>
                    {formatDate(session.startTime)}
                  </ThemedText>
                  <ThemedText style={styles.sessionTime}>
                    {formatTime(session.startTime)}
                  </ThemedText>
                </View>
                <ThemedText style={[styles.sessionDuration, { color: accentColor }]}>
                  {formatDuration(session.durationSeconds || 0)}
                </ThemedText>
              </Animated.View>
            ))}
          </View>
        )}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingText: {
    textAlign: "center",
    marginTop: 100,
    color: Colors.dark.textSecondary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  headerInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  habitName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  habitStats: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  statLabel: {
    fontSize: 10,
    color: Colors.dark.textSecondary,
    marginTop: 2,
    textAlign: "center",
  },
  calendarSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.md,
  },
  sessionsSection: {
    marginTop: Spacing.md,
  },
  emptyState: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  sessionsList: {
    gap: Spacing.sm,
  },
  sessionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  sessionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sessionInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  sessionDate: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  sessionTime: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  sessionDuration: {
    fontSize: 15,
    fontWeight: "700",
  },
});
