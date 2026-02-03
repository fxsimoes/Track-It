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
import { getHabits, getSessions } from "@/lib/storage";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

function isToday(dateString: string): boolean {
  const date = new Date(dateString);
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();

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

  const handleHabitPress = (habit: Habit) => {
    navigation.navigate("Session", { habit });
  };

  const handleCountdownPress = (habit: Habit, minutes: number) => {
    navigation.navigate("Session", { habit, countdownMinutes: minutes });
  };

  const handleSettingsPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("Settings");
  };

  const todayStats = useMemo(() => {
    const stats: Record<string, { sessions: number; minutes: number }> = {};
    
    habits.forEach((habit) => {
      stats[habit.id] = { sessions: 0, minutes: 0 };
    });

    sessions.forEach((session) => {
      if (isToday(session.startTime)) {
        if (stats[session.habitId]) {
          stats[session.habitId].sessions += 1;
          stats[session.habitId].minutes += Math.floor((session.durationSeconds || 0) / 60);
        }
      }
    });

    return stats;
  }, [habits, sessions]);

  const availableHeight = SCREEN_HEIGHT - headerHeight - tabBarHeight - 100;
  const cardSpacing = Math.min(Spacing["2xl"], availableHeight * 0.06);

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
          const habitStats = todayStats[habit.id] || { sessions: 0, minutes: 0 };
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
                todaySessions={habitStats.sessions}
                todayMinutes={habitStats.minutes}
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
    paddingVertical: Spacing.lg,
  },
});
