import React, { useState, useCallback } from "react";
import { StyleSheet, View, ScrollView, Pressable, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useFocusEffect } from "@react-navigation/native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Dumbbell, Brain, Home, Heart, Check } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Habit } from "@/types/habit";
import { getHabits } from "@/lib/storage";
import { BorderRadius, Spacing, Colors } from "@/constants/theme";
import { useThemeContext } from "@/context/ThemeContext";

const COLOR_PALETTE = [
  "#EC4899", "#F43F5E", "#EF4444", "#F97316", "#F59E0B", "#EAB308",
  "#84CC16", "#22C55E", "#10B981", "#14B8A6", "#06B6D4", "#0EA5E9",
  "#3B82F6", "#6366F1", "#8B5CF6", "#A855F7", "#D946EF", "#F472B6",
];

function getHabitIcon(icon: string, size: number = 20) {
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
      return <Dumbbell size={size} color={color} strokeWidth={2.5} />;
  }
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { useGradients, setUseGradients, getHabitColor, setHabitColor, initializeHabitColors } = useThemeContext();
  
  const [habits, setHabits] = useState<Habit[]>([]);
  const [expandedHabit, setExpandedHabit] = useState<string | null>(null);

  const loadHabits = useCallback(async () => {
    const habitsData = await getHabits();
    setHabits(habitsData);
    initializeHabitColors(habitsData);
  }, [initializeHabitColors]);

  useFocusEffect(
    useCallback(() => {
      loadHabits();
    }, [loadHabits])
  );

  const handleGradientToggle = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUseGradients(value);
  };

  const handleHabitPress = (habitId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedHabit(expandedHabit === habitId ? null : habitId);
  };

  const handleColorSelect = (habitId: string, color: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setHabitColor(habitId, color);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View
        entering={FadeInDown.duration(400).springify()}
        style={styles.section}
      >
        <ThemedText style={styles.sectionTitle}>Display</ThemedText>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <ThemedText style={styles.settingLabel}>Use Gradients</ThemedText>
              <ThemedText style={styles.settingDescription}>
                Show gradient backgrounds on habit cards
              </ThemedText>
            </View>
            <Switch
              value={useGradients}
              onValueChange={handleGradientToggle}
              trackColor={{ 
                false: Colors.dark.backgroundSecondary, 
                true: "#22C55E" 
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(100).duration(400).springify()}
        style={styles.section}
      >
        <ThemedText style={styles.sectionTitle}>Habit Colors</ThemedText>
        <ThemedText style={styles.sectionDescription}>
          Tap a habit to customize its color
        </ThemedText>
        
        <View style={styles.habitsCard}>
          {habits.map((habit, index) => {
            const habitColor = getHabitColor(habit.id);
            const isExpanded = expandedHabit === habit.id;
            
            return (
              <Animated.View
                key={habit.id}
                entering={FadeInDown.delay(150 + index * 50).duration(300)}
              >
                <Pressable
                  onPress={() => handleHabitPress(habit.id)}
                  style={styles.habitRow}
                >
                  <View style={[styles.habitIcon, { backgroundColor: habitColor }]}>
                    {getHabitIcon(habit.icon, 18)}
                  </View>
                  <ThemedText style={styles.habitName}>{habit.name}</ThemedText>
                  <View style={[styles.colorPreview, { backgroundColor: habitColor }]} />
                </Pressable>
                
                {isExpanded ? (
                  <View style={styles.colorPalette}>
                    {COLOR_PALETTE.map((color) => (
                      <Pressable
                        key={color}
                        onPress={() => handleColorSelect(habit.id, color)}
                        style={[
                          styles.colorOption,
                          { backgroundColor: color },
                          habitColor === color && styles.colorOptionSelected,
                        ]}
                      >
                        {habitColor === color ? (
                          <Check size={16} color="#FFFFFF" strokeWidth={3} />
                        ) : null}
                      </Pressable>
                    ))}
                  </View>
                ) : null}
                
                {index < habits.length - 1 ? <View style={styles.divider} /> : null}
              </Animated.View>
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
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.sm,
  },
  sectionDescription: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.md,
  },
  card: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  settingDescription: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  habitsCard: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
  },
  habitRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  habitIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  habitName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: Spacing.md,
  },
  colorPreview: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  colorPalette: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.dark.border,
    marginVertical: Spacing.xs,
  },
});
