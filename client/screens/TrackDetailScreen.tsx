import React, { useState, useCallback } from "react";
import { StyleSheet, View, ScrollView, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useFocusEffect, useRoute, RouteProp } from "@react-navigation/native";
import { Dumbbell, Brain, Home } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { ActivityCalendar } from "@/components/ActivityCalendar";
import { Habit, Session } from "@/types/habit";
import { getHabits, getSessions } from "@/lib/storage";
import { Colors, Gradients, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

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

function getGradientColor(track: string): string {
  switch (track) {
    case "physical":
      return Gradients.physicalGrind[0];
    case "flow":
      return Gradients.deepFlow[0];
    case "zen":
      return Gradients.zenHome[0];
    default:
      return Gradients.physicalGrind[0];
  }
}

export default function TrackDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<TrackDetailRouteProp>();
  const { habitId } = route.params;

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

  const accentColor = getGradientColor(habit.track);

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

  const sessionListTitle = selectedDate
    ? `Sessions on ${new Date(selectedDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })}`
    : `Sessions in ${currentMonth.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })}`;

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
          {getIcon(habit.icon, 32)}
        </View>
        <ThemedText style={styles.habitName}>{habit.name}</ThemedText>
        <ThemedText style={styles.subtitle}>Activity Overview</ThemedText>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(100).duration(400).springify()}
        style={styles.statsRow}
      >
        <View style={styles.statBox}>
          <ThemedText style={[styles.statValue, { color: accentColor }]}>
            {habit.totalSessions}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Total Sessions</ThemedText>
        </View>
        <View style={styles.statBox}>
          <ThemedText style={[styles.statValue, { color: accentColor }]}>
            {habit.totalMinutes}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Total Minutes</ThemedText>
        </View>
        <View style={styles.statBox}>
          <ThemedText style={[styles.statValue, { color: accentColor }]}>
            {habit.streak}
          </ThemedText>
          <ThemedText style={styles.statLabel}>Current Streak</ThemedText>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(400).springify()}>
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
        style={styles.recentSection}
      >
        <ThemedText style={styles.sectionTitle}>{sessionListTitle}</ThemedText>
        {sortedSessions.length > 0 ? (
          sortedSessions.map((session) => {
            const date = new Date(session.startTime);
            const minutes = Math.floor(session.durationSeconds / 60);
            return (
              <View key={session.id} style={styles.sessionRow}>
                <View style={styles.sessionDate}>
                  <ThemedText style={styles.sessionDay}>
                    {date.toLocaleDateString("en-US", { weekday: "short" })}
                  </ThemedText>
                  <ThemedText style={styles.sessionDateText}>
                    {date.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </ThemedText>
                </View>
                <View style={styles.sessionInfo}>
                  <ThemedText style={styles.sessionDuration}>
                    {minutes} min
                  </ThemedText>
                  <ThemedText style={styles.sessionTime}>
                    {date.toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </ThemedText>
                </View>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyText}>No sessions recorded</ThemedText>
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
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginTop: 100,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  habitName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.xl,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: "center",
    marginHorizontal: Spacing.xs,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 2,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.md,
  },
  recentSection: {
    marginTop: Spacing.xl,
  },
  sessionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sessionDate: {},
  sessionDay: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  sessionDateText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  sessionInfo: {
    alignItems: "flex-end",
  },
  sessionDuration: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  sessionTime: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  emptyState: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
});
