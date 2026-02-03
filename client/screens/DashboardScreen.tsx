import React, { useState, useCallback, useMemo } from "react";
import { StyleSheet, View, ScrollView, RefreshControl, Dimensions, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Settings } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { HabitCard } from "@/components/HabitCard";
import { Habit, Session } from "@/types/habit";
import { getHabits, getSessions, saveSession, saveHabits, updateStats, isToday, removeTodayBooleanSession } from "@/lib/storage";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { useThemeContext } from "@/context/ThemeContext";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();
  const { initializeHabitColors } = useThemeContext();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [refreshing, setRefreshing] = useState(false);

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

  const handleHabitPress = (habit: Habit) => {
    if (habit.type === "boolean") return;
    navigation.navigate("Session", { habit });
  };

  const handleCountdownPress = (habit: Habit, minutes: number) => {
    navigation.navigate("Session", { habit, countdownMinutes: minutes });
  };

  const handleBooleanComplete = async (habit: Habit) => {
    const habitStats = todayStats[habit.id];
    const alreadyCompleted = habitStats?.completed;

    if (alreadyCompleted) {
      const removedSession = await removeTodayBooleanSession(habit.id);
      if (removedSession) {
        const updatedHabits = habits.map((h) => {
          if (h.id !== habit.id) return h;
          const updatedHabit = { ...h };
          updatedHabit.totalSessions = Math.max(0, updatedHabit.totalSessions - 1);
          return updatedHabit;
        });
        await saveHabits(updatedHabits);
        setHabits(updatedHabits);
        setSessions(sessions.filter((s) => s.id !== removedSession.id));
      }
      return;
    }

    const now = new Date();
    const session: Session = {
      id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      habitId: habit.id,
      startTime: now.toISOString(),
      endTime: now.toISOString(),
      durationSeconds: 0,
      completed: true,
    };

    await saveSession(session);

    const updatedHabits = habits.map((h) => {
      if (h.id !== habit.id) return h;
      
      const updatedHabit = { ...h };
      updatedHabit.totalSessions += 1;

      if (updatedHabit.lastSessionDate) {
        if (!isToday(updatedHabit.lastSessionDate)) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const lastSession = new Date(updatedHabit.lastSessionDate);
          if (
            lastSession.getDate() === yesterday.getDate() &&
            lastSession.getMonth() === yesterday.getMonth() &&
            lastSession.getFullYear() === yesterday.getFullYear()
          ) {
            updatedHabit.streak += 1;
          } else {
            updatedHabit.streak = 1;
          }
        }
      } else {
        updatedHabit.streak = 1;
      }
      
      updatedHabit.lastSessionDate = now.toISOString();
      return updatedHabit;
    });

    await saveHabits(updatedHabits);
    await updateStats(session);
    setHabits(updatedHabits);
    setSessions([...sessions, session]);
  };

  const handleSettingsPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("Settings");
  };

  const todayStats = useMemo(() => {
    const stats: Record<string, { sessions: number; minutes: number; completed: boolean }> = {};
    
    habits.forEach((habit) => {
      stats[habit.id] = { sessions: 0, minutes: 0, completed: false };
    });

    sessions.forEach((session) => {
      if (isToday(session.startTime)) {
        if (stats[session.habitId]) {
          stats[session.habitId].sessions += 1;
          stats[session.habitId].minutes += Math.floor((session.durationSeconds || 0) / 60);
          stats[session.habitId].completed = true;
        }
      }
    });

    return stats;
  }, [habits, sessions]);

  const availableHeight = SCREEN_HEIGHT - headerHeight - tabBarHeight - 100;
  const cardSpacing = Math.min(Spacing.xl, availableHeight * 0.04);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          minHeight: SCREEN_HEIGHT,
        }
      ]}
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
      <View style={styles.header}>
        <View style={styles.headerLeft} />
        <ThemedText style={styles.subtitle}>
          Track your daily habits
        </ThemedText>
        <Pressable 
          onPress={handleSettingsPress}
          style={styles.settingsButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Settings size={22} color={Colors.dark.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.habitsContainer}>
        {habits.map((habit, index) => {
          const habitStats = todayStats[habit.id] || { sessions: 0, minutes: 0, completed: false };
          return (
            <Animated.View 
              key={habit.id}
              entering={FadeInDown.delay(index * 100).springify()}
              style={{ marginBottom: cardSpacing }}
            >
              <HabitCard 
                habit={habit} 
                onPress={() => handleHabitPress(habit)}
                onCountdownPress={(minutes) => handleCountdownPress(habit, minutes)}
                onBooleanComplete={() => handleBooleanComplete(habit)}
                todaySessions={habitStats.sessions}
                todayMinutes={habitStats.minutes}
                completedToday={habitStats.completed}
              />
            </Animated.View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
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
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  settingsButton: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
  },
  habitsContainer: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: Spacing.md,
  },
});
