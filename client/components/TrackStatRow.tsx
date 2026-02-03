import React from "react";
import { StyleSheet, View } from "react-native";
import { Dumbbell, Brain, Home } from "lucide-react-native";
import Animated, { FadeInRight } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Habit, TrackType } from "@/types/habit";
import { Gradients, BorderRadius, Spacing, Colors } from "@/constants/theme";

interface TrackStatRowProps {
  habit: Habit;
  delay?: number;
}

function getIcon(icon: string, size: number = 24) {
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

function getGradientColor(track: TrackType): string {
  switch (track) {
    case "physical":
      return Gradients.physicalGrind[0];
    case "flow":
      return Gradients.deepFlow[0];
    case "zen":
      return Gradients.zenHome[0];
    default:
      return Gradients.physicalGrind[0];
  }
}

export function TrackStatRow({ habit, delay = 0 }: TrackStatRowProps) {
  const color = getGradientColor(habit.track);

  return (
    <Animated.View
      entering={FadeInRight.delay(delay).duration(400).springify()}
      style={styles.container}
    >
      <View style={[styles.iconContainer, { backgroundColor: color }]}>
        {getIcon(habit.icon, 20)}
      </View>
      <View style={styles.content}>
        <ThemedText style={styles.name}>{habit.name}</ThemedText>
        <ThemedText style={styles.stats}>
          {habit.totalMinutes} min | {habit.totalSessions} sessions
        </ThemedText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    marginLeft: Spacing.lg,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  stats: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
});
