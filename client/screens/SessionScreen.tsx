import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, View, Pressable, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
} from "react-native-reanimated";
import { X, Pause, Play, Check } from "lucide-react-native";

import { ThemedText } from "@/components/ThemedText";
import { CircularProgress } from "@/components/CircularProgress";
import { Habit, TrackType, Session } from "@/types/habit";
import { getHabits, saveHabits, saveSession, updateStats, isToday } from "@/lib/storage";
import { Gradients, BorderRadius, Spacing, Colors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type SessionRouteProp = RouteProp<RootStackParamList, "Session">;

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

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export default function SessionScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<SessionRouteProp>();
  const { habit } = route.params;

  const [isRunning, setIsRunning] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<Date>(new Date());

  const gradient = getGradient(habit.track);
  const pauseButtonScale = useSharedValue(1);
  const finishButtonScale = useSharedValue(1);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    pulseScale.value = withRepeat(
      withSequence(
        withSpring(1.02, { damping: 10, stiffness: 100 }),
        withSpring(1, { damping: 10, stiffness: 100 })
      ),
      -1,
      true
    );
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRunning(!isRunning);
  };

  const handleFinish = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsRunning(false);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    const session: Session = {
      id: Date.now().toString(),
      habitId: habit.id,
      startTime: startTimeRef.current.toISOString(),
      endTime: new Date().toISOString(),
      durationSeconds: elapsedSeconds,
      completed: true,
    };

    await saveSession(session);

    const habits = await getHabits();
    const habitIndex = habits.findIndex((h) => h.id === habit.id);

    if (habitIndex !== -1) {
      const updatedHabit = { ...habits[habitIndex] };
      updatedHabit.totalMinutes += Math.floor(elapsedSeconds / 60);
      updatedHabit.totalSessions += 1;

      if (!isToday(updatedHabit.lastSessionDate)) {
        updatedHabit.streak += 1;
      }
      updatedHabit.lastSessionDate = new Date().toISOString();

      habits[habitIndex] = updatedHabit;
      await saveHabits(habits);
    }

    await updateStats(session);

    navigation.goBack();
  };

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    navigation.goBack();
  };

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const pauseButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pauseButtonScale.value }],
  }));

  const finishButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: finishButtonScale.value }],
  }));

  const handlePauseButtonPressIn = () => {
    pauseButtonScale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
  };

  const handlePauseButtonPressOut = () => {
    pauseButtonScale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handleFinishButtonPressIn = () => {
    finishButtonScale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
  };

  const handleFinishButtonPressOut = () => {
    finishButtonScale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const progress = Math.min(elapsedSeconds / 3600, 1);

  return (
    <LinearGradient
      colors={[Colors.dark.backgroundRoot, gradient[0], gradient[1]]}
      locations={[0, 0.6, 1]}
      style={styles.container}
    >
      <View style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}>
        <Pressable
          onPress={handleClose}
          style={styles.closeButton}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          testID="close-session-button"
        >
          <X size={28} color="#FFFFFF" strokeWidth={2.5} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <Animated.View style={pulseAnimatedStyle}>
          <CircularProgress progress={progress} color={gradient[1]}>
            <ThemedText style={styles.timer}>{formatTime(elapsedSeconds)}</ThemedText>
            <ThemedText style={styles.habitName}>{habit.name}</ThemedText>
          </CircularProgress>
        </Animated.View>

        <ThemedText style={styles.sessionCount}>
          Session #{habit.totalSessions + 1}
        </ThemedText>
      </View>

      <View style={[styles.controls, { paddingBottom: insets.bottom + Spacing["3xl"] }]}>
        <View style={styles.buttonRow}>
          <AnimatedPressable
            onPress={handleToggle}
            onPressIn={handlePauseButtonPressIn}
            onPressOut={handlePauseButtonPressOut}
            style={[styles.controlButton, pauseButtonAnimatedStyle]}
            testID="toggle-session-button"
          >
            <LinearGradient
              colors={gradient as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.controlButtonGradient}
            >
              {isRunning ? (
                <>
                  <Pause size={28} color="#FFFFFF" fill="#FFFFFF" />
                  <ThemedText style={styles.controlButtonText}>PAUSE</ThemedText>
                </>
              ) : (
                <>
                  <Play size={28} color="#FFFFFF" fill="#FFFFFF" />
                  <ThemedText style={styles.controlButtonText}>RESUME</ThemedText>
                </>
              )}
            </LinearGradient>
          </AnimatedPressable>

          <AnimatedPressable
            onPress={handleFinish}
            onPressIn={handleFinishButtonPressIn}
            onPressOut={handleFinishButtonPressOut}
            style={[styles.finishButton, finishButtonAnimatedStyle]}
            testID="finish-session-button"
          >
            <Check size={24} color="#FFFFFF" strokeWidth={3} />
            <ThemedText style={styles.finishButtonText}>FINISH</ThemedText>
          </AnimatedPressable>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-start",
    paddingHorizontal: Spacing.lg,
  },
  closeButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  timer: {
    fontSize: 48,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.sm,
  },
  habitName: {
    fontSize: 18,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.8)",
  },
  sessionCount: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: Spacing["3xl"],
  },
  controls: {
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  controlButton: {
    flex: 1,
    height: 60,
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  controlButtonGradient: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.md,
  },
  controlButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  finishButton: {
    flex: 1,
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.dark.success,
    borderRadius: BorderRadius.full,
  },
  finishButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
});
