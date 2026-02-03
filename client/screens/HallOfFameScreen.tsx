import React, { useState, useCallback } from "react";
import { StyleSheet, View, ScrollView, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { TrackStatRow } from "@/components/TrackStatRow";
import { Habit, HabitStats } from "@/types/habit";
import { getHabits, getStats } from "@/lib/storage";
import { Colors, Gradients, Spacing } from "@/constants/theme";

export default function HallOfFameScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();

  const [stats, setStats] = useState<HabitStats>({
    totalMinutes: 0,
    totalSessions: 0,
    bestStreak: 0,
    activeDays: 0,
  });
  const [habits, setHabits] = useState<Habit[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [statsData, habitsData] = await Promise.all([getStats(), getHabits()]);
    setStats(statsData);
    setHabits(habitsData);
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

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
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
        <ThemedText style={styles.subtitle}>Your lifetime achievements</ThemedText>
      </Animated.View>

      <View style={styles.statsGrid}>
        <StatCard
          value={stats.totalMinutes}
          label="Total Minutes"
          gradient={Gradients.physicalGrind}
          delay={100}
        />
        <StatCard
          value={stats.totalSessions}
          label="Total Sessions"
          gradient={Gradients.deepFlow}
          delay={200}
        />
        <StatCard
          value={stats.bestStreak}
          label="Best Streak"
          gradient={Gradients.zenHome}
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
        style={styles.trackSection}
      >
        <ThemedText style={styles.sectionTitle}>Per-Track Breakdown</ThemedText>
        {habits.map((habit, index) => (
          <TrackStatRow key={habit.id} habit={habit} delay={600 + index * 100} />
        ))}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: Spacing["2xl"],
    alignItems: "center",
  },
  subtitle: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: Spacing.lg,
    marginBottom: Spacing["3xl"],
  },
  trackSection: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.lg,
  },
});
