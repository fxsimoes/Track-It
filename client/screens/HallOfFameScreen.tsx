import React, { useState, useCallback } from "react";
import { StyleSheet, View, ScrollView, RefreshControl, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import { ChevronRight, Dumbbell, Brain, Home, Settings } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { UnifiedCalendar } from "@/components/UnifiedCalendar";
import { Habit, HabitStats, Session, TrackType } from "@/types/habit";
import { getHabits, getStats, getSessions } from "@/lib/storage";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { useThemeContext } from "@/context/ThemeContext";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

function getTrackIcon(track: TrackType, size: number = 20) {
  const color = "#FFFFFF";
  switch (track) {
    case "physical":
      return <Dumbbell size={size} color={color} strokeWidth={2.5} />;
    case "flow":
      return <Brain size={size} color={color} strokeWidth={2.5} />;
    case "zen":
      return <Home size={size} color={color} strokeWidth={2.5} />;
  }
}

export default function HallOfFameScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();
  const { getTrackColors } = useThemeContext();

  const [stats, setStats] = useState<HabitStats>({
    totalMinutes: 0,
    totalSessions: 0,
    bestStreak: 0,
    activeDays: 0,
  });
  const [habits, setHabits] = useState<Habit[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [statsData, habitsData, sessionsData] = await Promise.all([
      getStats(),
      getHabits(),
      getSessions(),
    ]);
    setStats(statsData);
    setHabits(habitsData);
    setSessions(sessionsData);
  }, []);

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

  const handleTrackPress = (habitId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("TrackDetail", { habitId });
  };

  const handleSettingsPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("Settings");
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

      <View style={styles.statsGrid}>
        <StatCard
          value={stats.totalMinutes}
          label="Total Minutes"
          gradient={getTrackColors("physical")}
          delay={100}
        />
        <StatCard
          value={stats.totalSessions}
          label="Total Sessions"
          gradient={getTrackColors("flow")}
          delay={200}
        />
        <StatCard
          value={stats.bestStreak}
          label="Best Streak"
          gradient={getTrackColors("zen")}
          delay={300}
        />
        <StatCard
          value={stats.activeDays}
          label="Active Days"
          gradient={["#F59E0B", "#EF4444"]}
          delay={400}
        />
      </View>

      <Animated.View
        entering={FadeInDown.delay(500).duration(400).springify()}
        style={styles.calendarSection}
      >
        <ThemedText style={styles.sectionTitle}>Activity Overview</ThemedText>
        <UnifiedCalendar sessions={sessions} habits={habits} />
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(600).duration(400).springify()}
        style={styles.tracksSection}
      >
        <ThemedText style={styles.sectionTitle}>Track Details</ThemedText>
        <View style={styles.tracksList}>
          {habits.map((habit) => {
            const colors = getTrackColors(habit.track);
            return (
              <Pressable
                key={habit.id}
                onPress={() => handleTrackPress(habit.id)}
                style={[styles.trackRow, { backgroundColor: colors[1] + "40" }]}
                testID={`track-stat-${habit.id}`}
              >
                <View style={[styles.trackIcon, { backgroundColor: colors[1] }]}>
                  {getTrackIcon(habit.track, 18)}
                </View>
                <View style={styles.trackInfo}>
                  <ThemedText style={styles.trackName}>{habit.name}</ThemedText>
                  <ThemedText style={styles.trackStats}>
                    {habit.totalSessions} sessions · {habit.totalMinutes} min
                  </ThemedText>
                </View>
                <ChevronRight size={20} color={Colors.dark.textSecondary} />
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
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
    marginBottom: Spacing.xl,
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: Spacing.md,
    marginBottom: Spacing.xl,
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
  tracksSection: {
    marginTop: Spacing.md,
  },
  tracksList: {
    gap: Spacing.sm,
  },
  trackRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  trackIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  trackInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  trackName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  trackStats: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
});
