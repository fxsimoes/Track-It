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
import { ConfirmModal } from "@/components/ConfirmModal";
import { Habit, Session } from "@/types/habit";
import { getHabits, saveHabits, saveSession, updateStats, isToday } from "@/lib/storage";
import { BorderRadius, Spacing, Colors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { useThemeContext } from "@/context/ThemeContext";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

type SessionRouteProp = RouteProp<RootStackParamList, "Session">;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function formatTime(seconds: number): string {
  const mins = Math.floor(Math.abs(seconds) / 60);
  const secs = Math.abs(seconds) % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function formatStartTime(date: Date): string {
  const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
  const monthDay = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${dayName}, ${monthDay} at ${time}`;
}

export default function SessionScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<SessionRouteProp>();
  const { habit, countdownMinutes } = route.params;
  const { getHabitGradient, useGradients } = useThemeContext();

  const isCountdown = countdownMinutes !== undefined && countdownMinutes > 0;
  const initialSeconds = isCountdown ? countdownMinutes * 60 : 0;
  
  const [isRunning, setIsRunning] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [countdownComplete, setCountdownComplete] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<Date>(new Date());

  const colors = getHabitGradient(habit.id);
  const gradient = useGradients ? colors : [colors[1], colors[1]];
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
        if (isCountdown) {
          setRemainingSeconds((prev) => {
            if (prev <= 1) {
              if (intervalRef.current) {
                clearInterval(intervalRef.current);
              }
              setCountdownComplete(true);
              setIsRunning(false);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isCountdown]);

  const handlePauseResume = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRunning(!isRunning);
  };

  const handleCancel = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowConfirmModal(true);
  };

  const handleConfirmCancel = () => {
    setShowConfirmModal(false);
    navigation.goBack();
  };

  const handleFinish = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    const endTime = new Date();
    const session: Session = {
      id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      habitId: habit.id,
      startTime: startTimeRef.current.toISOString(),
      endTime: endTime.toISOString(),
      durationSeconds: elapsedSeconds,
      completed: true,
    };

    await saveSession(session);

    const habits = await getHabits();
    const habitIndex = habits.findIndex((h) => h.id === habit.id);
    
    if (habitIndex !== -1) {
      const updatedHabit = { ...habits[habitIndex] };
      updatedHabit.totalSessions += 1;
      updatedHabit.totalMinutes += Math.floor(elapsedSeconds / 60);

      if (updatedHabit.lastSessionDate) {
        if (isToday(updatedHabit.lastSessionDate)) {
        } else {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const lastSession = new Date(updatedHabit.lastSessionDate);
          if (
            lastSession.getDate() === yesterday.getDate() &&
            lastSession.getMonth() === yesterday.getMonth() &&
            lastSession.getFullYear() === yesterday.getFullYear()
          ) {
            updatedHabit.streak += 1;
          } else {
            updatedHabit.streak = 1;
          }
        }
      } else {
        updatedHabit.streak = 1;
      }
      
      updatedHabit.lastSessionDate = endTime.toISOString();
      habits[habitIndex] = updatedHabit;
      await saveHabits(habits);
    }

    await updateStats(session);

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

  const displayTime = isCountdown ? remainingSeconds : elapsedSeconds;
  const progress = isCountdown && initialSeconds > 0 
    ? (initialSeconds - remainingSeconds) / initialSeconds 
    : 0;

  return (
    <LinearGradient
      colors={gradient as [string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={[styles.content, { paddingTop: insets.top + Spacing.lg }]}>
        <View style={styles.header}>
          <Pressable
            onPress={handleCancel}
            style={styles.cancelButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <X size={28} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>
          <View style={styles.headerInfo}>
            <ThemedText style={styles.habitName}>{habit.name}</ThemedText>
            <ThemedText style={styles.startTime}>
              Started {formatStartTime(startTimeRef.current)}
            </ThemedText>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.timerContainer}>
          <Animated.View style={pulseAnimatedStyle}>
            {isCountdown ? (
              <CircularProgress
                progress={progress}
                color="#FFFFFF"
              >
                <View style={styles.timerContent}>
                  <ThemedText style={styles.timerLabel}>
                    {countdownComplete ? "COMPLETE!" : "REMAINING"}
                  </ThemedText>
                  <ThemedText style={styles.timerText}>{formatTime(displayTime)}</ThemedText>
                  <ThemedText style={styles.elapsedLabel}>
                    {elapsedSeconds > 0 ? `${formatTime(elapsedSeconds)} elapsed` : ""}
                  </ThemedText>
                </View>
              </CircularProgress>
            ) : (
              <View style={styles.countUpContainer}>
                <ThemedText style={styles.timerLabel}>ELAPSED TIME</ThemedText>
                <ThemedText style={styles.timerText}>{formatTime(displayTime)}</ThemedText>
              </View>
            )}
          </Animated.View>
        </View>

        <View style={[styles.controls, { paddingBottom: insets.bottom + Spacing.xl }]}>
          {!countdownComplete ? (
            <AnimatedPressable
              onPress={handlePauseResume}
              onPressIn={() => {
                pauseButtonScale.value = withSpring(0.9);
              }}
              onPressOut={() => {
                pauseButtonScale.value = withSpring(1);
              }}
              style={[styles.pauseButton, pauseButtonAnimatedStyle]}
            >
              {isRunning ? (
                <Pause size={32} color="#FFFFFF" fill="#FFFFFF" />
              ) : (
                <Play size={32} color="#FFFFFF" fill="#FFFFFF" />
              )}
            </AnimatedPressable>
          ) : null}

          <AnimatedPressable
            onPress={handleFinish}
            onPressIn={() => {
              finishButtonScale.value = withSpring(0.95);
            }}
            onPressOut={() => {
              finishButtonScale.value = withSpring(1);
            }}
            style={[styles.finishButton, finishButtonAnimatedStyle]}
          >
            <Check size={24} color="#FFFFFF" strokeWidth={3} />
            <ThemedText style={styles.finishText}>
              {countdownComplete ? "SAVE SESSION" : "FINISH"}
            </ThemedText>
          </AnimatedPressable>
        </View>
      </View>

      <ConfirmModal
        visible={showConfirmModal}
        title="Cancel Session?"
        message="Are you sure you want to cancel this session? Your progress will not be saved."
        confirmText="Cancel Session"
        cancelText="Keep Going"
        onConfirm={handleConfirmCancel}
        onCancel={() => setShowConfirmModal(false)}
        confirmColor="#EF4444"
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cancelButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerInfo: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: Spacing.md,
  },
  habitName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
  },
  startTime: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: 4,
  },
  headerSpacer: {
    width: 44,
  },
  timerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  timerContent: {
    alignItems: "center",
  },
  countUpContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: SCREEN_WIDTH * 0.7,
    height: SCREEN_WIDTH * 0.7,
    borderRadius: SCREEN_WIDTH * 0.35,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 12,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  timerLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.7)",
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  timerText: {
    fontSize: 64,
    fontWeight: "700",
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
  },
  elapsedLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: Spacing.sm,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.lg,
  },
  pauseButton: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  finishButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  finishText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
});
