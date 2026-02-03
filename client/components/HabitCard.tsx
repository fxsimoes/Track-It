import React, { useState } from "react";
import { StyleSheet, View, Pressable, Dimensions, Modal, TextInput } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Dumbbell, Brain, Home, Flame, Play, Timer, Heart, Check } from "lucide-react-native";

import { ThemedText } from "@/components/ThemedText";
import { Habit } from "@/types/habit";
import { BorderRadius, Spacing, Colors } from "@/constants/theme";
import { useThemeContext } from "@/context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - Spacing.lg * 2;

interface HabitCardProps {
  habit: Habit;
  onPress: () => void;
  onCountdownPress?: (minutes: number) => void;
  onBooleanComplete?: () => void;
  todaySessions?: number;
  todayMinutes?: number;
  completedToday?: boolean;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.5,
  stiffness: 200,
  overshootClamping: false,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function getIcon(icon: string, size: number = 28) {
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

function getStreakColor(streak: number): string {
  if (streak >= 8) return "#EF4444";
  if (streak >= 4) return "#F97316";
  return "#F59E0B";
}

const QUICK_TIMERS = [5, 15, 25, 30, 45, 60];

export function HabitCard({ 
  habit, 
  onPress, 
  onCountdownPress, 
  onBooleanComplete,
  todaySessions = 0, 
  todayMinutes = 0,
  completedToday = false,
}: HabitCardProps) {
  const [showTimerModal, setShowTimerModal] = useState(false);
  const [customMinutes, setCustomMinutes] = useState("");
  const scale = useSharedValue(1);
  const { getHabitGradient, useGradients, getHabitColor } = useThemeContext();
  
  const gradient = getHabitGradient(habit.id);
  const gradientColors = useGradients ? gradient : [gradient[1], gradient[1]];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const handleStartPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const handleTimerPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowTimerModal(true);
  };

  const handleQuickTimer = (minutes: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowTimerModal(false);
    onCountdownPress?.(minutes);
  };

  const handleCustomTimer = () => {
    const minutes = parseInt(customMinutes, 10);
    if (minutes > 0 && minutes <= 180) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setShowTimerModal(false);
      setCustomMinutes("");
      onCountdownPress?.(minutes);
    }
  };

  const handleBooleanComplete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onBooleanComplete?.();
  };

  const isBoolean = habit.type === "boolean";

  return (
    <>
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.container, animatedStyle]}
        testID={`habit-card-${habit.id}`}
      >
        <LinearGradient
          colors={gradientColors as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.topRow}>
            <View style={styles.iconContainer}>{getIcon(habit.icon)}</View>
            <View style={styles.titleContainer}>
              <ThemedText style={styles.name}>{habit.name}</ThemedText>
              <ThemedText style={styles.trackLabel}>
                {isBoolean ? "Daily Check-in" : "Timed Session"}
              </ThemedText>
            </View>
            
            {habit.streak > 0 ? (
              <View style={styles.streakBadge}>
                <Flame
                  size={18}
                  color={getStreakColor(habit.streak)}
                  fill={getStreakColor(habit.streak)}
                />
                <ThemedText style={styles.streakText}>{habit.streak}</ThemedText>
              </View>
            ) : null}
          </View>

          <View style={styles.bottomRow}>
            {isBoolean ? (
              <View style={styles.statsContainer}>
                <ThemedText style={styles.booleanStatus}>
                  {completedToday ? "Done today!" : "Tap to complete"}
                </ThemedText>
              </View>
            ) : (
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <ThemedText style={styles.statValue}>{todaySessions}</ThemedText>
                  <ThemedText style={styles.statLabel}>{todaySessions === 1 ? "Session" : "Sessions"}</ThemedText>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <ThemedText style={styles.statValue}>{todayMinutes}</ThemedText>
                  <ThemedText style={styles.statLabel}>Minutes</ThemedText>
                </View>
              </View>
            )}
            
            {isBoolean ? (
              <Pressable 
                onPress={handleBooleanComplete}
                style={[
                  styles.checkButton,
                  completedToday && styles.checkButtonCompleted,
                ]}
                disabled={completedToday}
              >
                <Check size={24} color="#FFFFFF" strokeWidth={3} />
              </Pressable>
            ) : (
              <View style={styles.buttonGroup}>
                <Pressable 
                  onPress={handleTimerPress}
                  style={styles.timerButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Timer size={18} color="#FFFFFF" strokeWidth={2.5} />
                </Pressable>
                <Pressable 
                  onPress={handleStartPress}
                  style={styles.startButton}
                >
                  <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
                  <ThemedText style={styles.startText}>START</ThemedText>
                </Pressable>
              </View>
            )}
          </View>
        </LinearGradient>
      </AnimatedPressable>

      <Modal
        visible={showTimerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTimerModal(false)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setShowTimerModal(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <ThemedText style={styles.modalTitle}>Set Countdown Timer</ThemedText>
            <ThemedText style={styles.modalSubtitle}>Choose duration for {habit.name}</ThemedText>
            
            <View style={styles.quickTimersGrid}>
              {QUICK_TIMERS.map((mins) => (
                <Pressable
                  key={mins}
                  style={[styles.quickTimerButton, { backgroundColor: gradient[0] }]}
                  onPress={() => handleQuickTimer(mins)}
                >
                  <ThemedText style={styles.quickTimerText}>{mins}</ThemedText>
                  <ThemedText style={styles.quickTimerLabel}>min</ThemedText>
                </Pressable>
              ))}
            </View>

            <View style={styles.customTimerRow}>
              <TextInput
                style={styles.customInput}
                placeholder="Custom..."
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="number-pad"
                value={customMinutes}
                onChangeText={setCustomMinutes}
                maxLength={3}
              />
              <Pressable
                style={[
                  styles.customStartButton,
                  { backgroundColor: gradient[1], opacity: customMinutes ? 1 : 0.5 }
                ]}
                onPress={handleCustomTimer}
                disabled={!customMinutes}
              >
                <ThemedText style={styles.customStartText}>Start</ThemedText>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
    alignSelf: "center",
  },
  gradient: {
    padding: Spacing.lg,
    justifyContent: "space-between",
    minHeight: 140,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  titleContainer: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  trackLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.75)",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  streakText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    marginLeft: 4,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Spacing.lg,
  },
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  statLabel: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.7)",
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    marginHorizontal: Spacing.md,
  },
  booleanStatus: {
    fontSize: 15,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.9)",
  },
  buttonGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  timerButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  startButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  startText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  checkButton: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  checkButtonCompleted: {
    backgroundColor: "#22C55E",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },
  modalContent: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.xs,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  quickTimersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  quickTimerButton: {
    width: 80,
    height: 60,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  quickTimerText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  quickTimerLabel: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.7)",
  },
  customTimerRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  customInput: {
    flex: 1,
    height: 48,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    color: "#FFFFFF",
    fontSize: 16,
  },
  customStartButton: {
    height: 48,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  customStartText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
