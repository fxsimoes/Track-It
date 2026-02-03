import React, { useState, useCallback, useMemo, useEffect } from "react";
import { StyleSheet, View, ScrollView, RefreshControl, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Dumbbell, Brain, Home, Calendar, Settings, Heart } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { FilterableCalendar } from "@/components/FilterableCalendar";
import { Habit, Session } from "@/types/habit";
import { getHabits, getSessions } from "@/lib/storage";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { useThemeContext } from "@/context/ThemeContext";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type FilterType = "all" | string;

function getHabitIcon(icon: string, size: number = 16) {
  const color = "#FFFFFF";
  switch (icon) {
    case "dumbbell":
      return <Dumbbell size={size} color={color} strokeWidth={2.5} />;
    case "brain":
      return <Brain size={size} color={color} strokeWidth={2.5} />;
    case "home":
      return <Home size={size} color={color} strokeWidth={2.5} />;
    case "heart":
      return <Heart size={size} color={color} strokeWidth={2.5} />;
    default:
      return <Calendar size={size} color={color} strokeWidth={2.5} />;
  }
}

export default function HallOfFameScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();
  const { getHabitColor, getHabitGradient, initializeHabitColors } = useThemeContext();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [selectedDate, setSelectedDate] = useState<string | null>(new Date().toDateString());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const loadData = useCallback(async () => {
    const [habitsData, sessionsData] = await Promise.all([
      getHabits(),
      getSessions(),
    ]);
    setHabits(habitsData);
    setSessions(sessionsData);
    initializeHabitColors(habitsData);
  }, [initializeHabitColors]);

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

  const handleSettingsPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("Settings");
  };

  const handleFilterPress = (filter: FilterType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveFilter(filter);
  };

  const filteredSessions = useMemo(() => {
    if (activeFilter === "all") return sessions;
    return sessions.filter((s) => s.habitId === activeFilter);
  }, [sessions, activeFilter]);

  const filteredHabits = useMemo(() => {
    if (activeFilter === "all") return habits;
    return habits.filter((h) => h.id === activeFilter);
  }, [habits, activeFilter]);

  const stats = useMemo(() => {
    const totalMinutes = filteredHabits.reduce((sum, h) => sum + h.totalMinutes, 0);
    const totalSessions = filteredHabits.reduce((sum, h) => sum + h.totalSessions, 0);
    const bestStreak = Math.max(...filteredHabits.map((h) => h.streak), 0);
    const activeDays = new Set(
      filteredSessions.map((s) => new Date(s.startTime).toDateString())
    ).size;

    return { totalMinutes, totalSessions, bestStreak, activeDays };
  }, [filteredHabits, filteredSessions]);

  const daySessions = useMemo(() => {
    if (!selectedDate) return [];
    return filteredSessions
      .filter((s) => new Date(s.startTime).toDateString() === selectedDate)
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }, [filteredSessions, selectedDate]);

  const formatDuration = (seconds: number, habitId?: string): string => {
    if (seconds === 0) {
      const habit = habits.find((h) => h.id === habitId);
      if (habit?.type === "boolean") {
        return "Done!";
      }
      return "0s";
    }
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

  const getHabitName = (habitId: string): string => {
    const habit = habits.find((h) => h.id === habitId);
    return habit?.name || "";
  };

  const getSessionColor = (habitId: string): string => {
    return getHabitColor(habitId);
  };

  const filters: { key: FilterType; label: string; icon: string }[] = [
    { key: "all", label: "All", icon: "calendar" },
    ...habits.map((h) => ({ key: h.id, label: h.name.split(" ")[0], icon: h.icon })),
  ];

  const getFilterColor = (filter: FilterType): string => {
    if (filter === "all") return "#FFFFFF";
    return getHabitColor(filter);
  };

  const getStatsGradient = (): [string, string] => {
    if (activeFilter === "all") return ["#F59E0B", "#EF4444"];
    return getHabitGradient(activeFilter);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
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
        <View style={styles.headerLeft} />
        <ThemedText style={styles.subtitle}>Your lifetime achievements</ThemedText>
        <Pressable 
          onPress={handleSettingsPress}
          style={styles.settingsButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Settings size={22} color={Colors.dark.textSecondary} />
        </Pressable>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(100).duration(400).springify()}
      >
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
                activeFilter === filter.key && { backgroundColor: getFilterColor(filter.key) },
              ]}
            >
              {getHabitIcon(filter.icon, 14)}
              <ThemedText style={[
                styles.filterText,
                activeFilter === filter.key && styles.filterTextActive,
              ]}>
                {filter.label}
              </ThemedText>
            </Pressable>
          ))}
        </ScrollView>
      </Animated.View>

      <View style={styles.statsGrid}>
        <StatCard
          value={stats.totalMinutes}
          label="Total Minutes"
          gradient={getStatsGradient()}
          delay={200}
        />
        <StatCard
          value={stats.totalSessions}
          label="Total Sessions"
          gradient={getStatsGradient()}
          delay={250}
        />
        <StatCard
          value={stats.bestStreak}
          label="Best Streak"
          gradient={getStatsGradient()}
          delay={300}
        />
        <StatCard
          value={stats.activeDays}
          label="Active Days"
          gradient={getStatsGradient()}
          delay={350}
        />
      </View>

      <Animated.View
        entering={FadeInDown.delay(400).duration(400).springify()}
        style={styles.calendarSection}
      >
        <ThemedText style={styles.sectionTitle}>Activity Overview</ThemedText>
        <FilterableCalendar
          sessions={filteredSessions}
          habits={filteredHabits}
          activeFilter={activeFilter}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          currentMonth={currentMonth}
          onMonthChange={setCurrentMonth}
        />
      </Animated.View>

      {selectedDate ? (
        <Animated.View
          entering={FadeInDown.duration(300).springify()}
          style={styles.sessionsSection}
        >
          <View style={styles.sessionsTitleRow}>
            <ThemedText style={styles.sectionTitle}>
              Sessions on {new Date(selectedDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </ThemedText>
            <Pressable onPress={() => setSelectedDate(null)}>
              <ThemedText style={styles.clearText}>Clear</ThemedText>
            </Pressable>
          </View>
          
          {daySessions.length === 0 ? (
            <View style={styles.emptyState}>
              <ThemedText style={styles.emptyText}>No sessions on this day</ThemedText>
            </View>
          ) : (
            <View style={styles.sessionsList}>
              {daySessions.map((session, index) => (
                <Animated.View
                  key={session.id}
                  entering={FadeInDown.delay(index * 50).duration(300)}
                  style={styles.sessionItem}
                >
                  <View style={[styles.sessionDot, { backgroundColor: getSessionColor(session.habitId) }]} />
                  <View style={styles.sessionInfo}>
                    <ThemedText style={styles.sessionName}>{getHabitName(session.habitId)}</ThemedText>
                    <ThemedText style={styles.sessionTime}>{formatTime(session.startTime)}</ThemedText>
                  </View>
                  <ThemedText style={[styles.sessionDuration, { color: getSessionColor(session.habitId) }]}>
                    {formatDuration(session.durationSeconds || 0, session.habitId)}
                  </ThemedText>
                </Animated.View>
              ))}
            </View>
          )}
        </Animated.View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  headerLeft: {
    width: 32,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.dark.textSecondary,
  },
  settingsButton: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
  },
  filterRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  filterTextActive: {
    color: "#FFFFFF",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  calendarSection: {
    marginBottom: Spacing.lg,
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
  sessionsTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  clearText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#22C55E",
  },
  emptyState: {
    padding: Spacing.xl,
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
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
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  sessionInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  sessionName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  sessionTime: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  sessionDuration: {
    fontSize: 16,
    fontWeight: "700",
  },
});
