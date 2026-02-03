import React, { useState, useCallback } from "react";
import { StyleSheet, View, ScrollView, RefreshControl, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { HabitCard } from "@/components/HabitCard";
import { Habit } from "@/types/habit";
import { getHabits } from "@/lib/storage";
import { Colors, Spacing } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadHabits = useCallback(async () => {
    const data = await getHabits();
    setHabits(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHabits();
    }, [loadHabits])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHabits();
    setRefreshing(false);
  };

  const handleHabitPress = (habit: Habit) => {
    navigation.navigate("Session", { habit });
  };

  const handleCountdownPress = (habit: Habit, minutes: number) => {
    navigation.navigate("Session", { habit, countdownMinutes: minutes });
  };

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
        <ThemedText style={styles.subtitle}>
          Track your daily habits
        </ThemedText>
      </View>

      <View style={styles.habitsContainer}>
        {habits.map((habit, index) => (
          <Animated.View 
            key={habit.id}
            entering={FadeInDown.delay(index * 100).springify()}
            style={{ marginBottom: cardSpacing }}
          >
            <HabitCard 
              habit={habit} 
              onPress={() => handleHabitPress(habit)}
              onCountdownPress={(minutes) => handleCountdownPress(habit, minutes)}
            />
          </Animated.View>
        ))}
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
    marginBottom: Spacing.xl,
    alignItems: "center",
  },
  subtitle: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  habitsContainer: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: Spacing.lg,
  },
});
