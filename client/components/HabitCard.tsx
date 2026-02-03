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
const CARD_WIDTH = SCREEN_WIDTH * 0.85;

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

function getIcon(icon: string, size: number = 32) {
  const color = "#FFFFFF";
  switch (icon) {
    case "dumbbell":
      return <Dumbbell size={size} color={color} strokeWidth={2} />;
    case "brain":
      return <Brain size={size} color={color} strokeWidth={2} />;
    case "home":
      return <Home size={size} color={color} strokeWidth={2} />;
    default:
      return <Dumbbell size={size} color={color} strokeWidth={2} />;
  }
}

function getStreakColor(streak: number): string {
  if (streak >= 8) return "#EF4444";
  if (streak >= 4) return "#F97316";
  return "#F59E0B";
}

export function HabitCard({ habit, onPress }: HabitCardProps) {
  const scale = useSharedValue(1);
  const gradient = getGradient(habit.track);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, springConfig);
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
    >
      <LinearGradient
        colors={gradient as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.iconContainer}>{getIcon(habit.icon)}</View>

        <View style={styles.content}>
          <ThemedText style={styles.name}>{habit.name}</ThemedText>
          <ThemedText style={styles.sessions}>
            {habit.totalSessions} sessions
          </ThemedText>
        </View>

        <View style={styles.streakContainer}>
          {habit.streak > 0 ? (
            <>
              <Flame
                size={24}
                color={getStreakColor(habit.streak)}
                fill={getStreakColor(habit.streak)}
              />
              <ThemedText style={styles.streakText}>{habit.streak}</ThemedText>
            </>
          ) : null}
        </View>

        <View style={styles.startButton}>
          <ThemedText style={styles.startText}>START</ThemedText>
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: 140,
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
    marginBottom: Spacing.lg,
    alignSelf: "center",
  },
  gradient: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing["2xl"],
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    marginLeft: Spacing.lg,
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  sessions: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
  },
  streakContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  streakText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginLeft: Spacing.xs,
  },
  startButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: BorderRadius.full,
  },
  startText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
