import React, { useState, useCallback } from "react";
import { StyleSheet, View, ScrollView, Pressable, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Check, Plus, ChevronRight } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Habit } from "@/types/habit";
import { getHabits } from "@/lib/storage";
import { BorderRadius, Spacing, Colors } from "@/constants/theme";
import { useThemeContext } from "@/context/ThemeContext";
import { ICON_MAP } from "@/constants/icons";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const COLOR_PALETTE = [
  "#EC4899", "#F43F5E", "#EF4444", "#F97316", "#F59E0B", "#EAB308",
  "#84CC16", "#22C55E", "#10B981", "#14B8A6", "#06B6D4", "#0EA5E9",
  "#3B82F6", "#6366F1", "#8B5CF6", "#A855F7", "#D946EF", "#F472B6",
];

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Settings">;

function getHabitIcon(icon: string, size: number = 20) {
  const IconComponent = ICON_MAP[icon];
  if (IconComponent) {
    return <IconComponent size={size} color="#FFFFFF" strokeWidth={2.5} />;
  }
  const DefaultIcon = ICON_MAP["star"];
  return <DefaultIcon size={size} color="#FFFFFF" strokeWidth={2.5} />;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp>();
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

  const handleEditHabit = (habit: Habit) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("HabitEditor", { habit });
  };

  const handleCreateHabit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("HabitEditor", {});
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
        <View style={styles.sectionHeader}>
          <View>
            <ThemedText style={styles.sectionTitle}>Your Habits</ThemedText>
            <ThemedText style={styles.sectionDescription}>
              Tap to change color, long-press to edit
            </ThemedText>
          </View>
          <Pressable onPress={handleCreateHabit} style={styles.addButton}>
            <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>
        </View>
        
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
                  onLongPress={() => handleEditHabit(habit)}
                  style={styles.habitRow}
                >
                  <View style={[styles.habitIcon, { backgroundColor: habitColor }]}>
                    {getHabitIcon(habit.icon, 18)}
                  </View>
                  <View style={styles.habitInfo}>
                    <ThemedText style={styles.habitName}>{habit.name}</ThemedText>
                    <ThemedText style={styles.habitType}>
                      {habit.type === "timed" ? "Timed" : "Daily"}
                    </ThemedText>
                  </View>
                  <View style={[styles.colorPreview, { backgroundColor: habitColor }]} />
                  <Pressable
                    onPress={() => handleEditHabit(habit)}
                    style={styles.editButton}
                    hitSlop={8}
                  >
                    <ChevronRight size={18} color={Colors.dark.textSecondary} strokeWidth={2} />
                  </Pressable>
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

      <Animated.View
        entering={FadeInDown.delay(200).duration(400).springify()}
        style={styles.section}
      >
        <Pressable onPress={handleCreateHabit} style={styles.createButton}>
          <Plus size={22} color="#22C55E" strokeWidth={2.5} />
          <ThemedText style={styles.createButtonText}>Create New Habit</ThemedText>
        </Pressable>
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
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  sectionDescription: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    backgroundColor: "#22C55E",
    justifyContent: "center",
    alignItems: "center",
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
  habitInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  habitName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  habitType: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  colorPreview: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
    marginRight: Spacing.sm,
  },
  editButton: {
    padding: Spacing.xs,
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
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.lg,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderColor: "#22C55E",
    borderStyle: "dashed",
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#22C55E",
  },
});
