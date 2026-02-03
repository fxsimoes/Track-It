import React from "react";
import { StyleSheet, View, Pressable, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Dumbbell, Brain, Home, Flame } from "lucide-react-native";

import { ThemedText } from "@/components/ThemedText";
import { Habit, TrackType } from "@/types/habit";
import { Gradients, BorderRadius, Spacing, Colors } from "@/constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - Spacing.lg * 2;

interface HabitCardProps {
  habit: Habit;
  onPress: () => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.5,
  stiffness: 200,
  overshootClamping: false,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function getGradient(track: TrackType): string[] {
  switch (track) {
    case "physical":
      return Gradients.physicalGrind;
    case "flow":
      return Gradients.deepFlow;
    case "zen":
      return Gradients.zenHome;
    default:
      return Gradients.physicalGrind;
  }
}

function getIcon(icon: string, size: number = 28) {
  const color = "#FFFFFF";
  switch (icon) {
    case "dumbbell":
      return <Dumbbell size={size} color={color} strokeWidth={2.5} />;
    case "brain":
      return <Brain size={size} color={color} strokeWidth={2.5} />;
    case "home":
      return <Home size={size} color={color} strokeWidth={2.5} />;
    default:
      return <Dumbbell size={size} color={color} strokeWidth={2.5} />;
  }
}

function getStreakColor(streak: number): string {
  if (streak >= 8) return "#EF4444";
  if (streak >= 4) return "#F97316";
  return "#F59E0B";
}

function getTrackLabel(track: TrackType): string {
  switch (track) {
    case "physical":
      return "Fitness";
    case "flow":
      return "Study/Work";
    case "zen":
      return "Chores";
    default:
      return "";
  }
}

export function HabitCard({ habit, onPress }: HabitCardProps) {
  const scale = useSharedValue(1);
  const gradient = getGradient(habit.track);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.container, animatedStyle]}
      testID={`habit-card-${habit.id}`}
    >
      <LinearGradient
        colors={gradient as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.topRow}>
          <View style={styles.iconContainer}>{getIcon(habit.icon)}</View>
          <View style={styles.titleContainer}>
            <ThemedText style={styles.name}>{habit.name}</ThemedText>
            <ThemedText style={styles.trackLabel}>{getTrackLabel(habit.track)}</ThemedText>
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
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <ThemedText style={styles.statValue}>{habit.totalSessions}</ThemedText>
              <ThemedText style={styles.statLabel}>Sessions</ThemedText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <ThemedText style={styles.statValue}>{habit.totalMinutes}</ThemedText>
              <ThemedText style={styles.statLabel}>Minutes</ThemedText>
            </View>
          </View>
          <View style={styles.startButton}>
            <ThemedText style={styles.startText}>START</ThemedText>
          </View>
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: 130,
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
    marginBottom: Spacing.md,
    alignSelf: "center",
  },
  gradient: {
    flex: 1,
    padding: Spacing.lg,
    justifyContent: "space-between",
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
  startButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: BorderRadius.full,
  },
  startText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
});
