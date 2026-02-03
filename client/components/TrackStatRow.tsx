import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Dumbbell, Brain, Home, ChevronRight } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, {
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Habit, TrackType } from "@/types/habit";
import { Gradients, BorderRadius, Spacing, Colors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

interface TrackStatRowProps {
  habit: Habit;
  delay?: number;
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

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
  const navigation = useNavigation<NavigationProp>();
  const color = getGradientColor(habit.track);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("TrackDetail", { habitId: habit.id });
  };

  return (
    <Animated.View entering={FadeInRight.delay(delay).duration(400).springify()}>
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.container, animatedStyle]}
        testID={`track-stat-${habit.id}`}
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
        <ChevronRight size={20} color={Colors.dark.textSecondary} />
      </AnimatedPressable>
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
