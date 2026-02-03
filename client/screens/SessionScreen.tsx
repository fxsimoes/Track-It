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
import { Habit, TrackType, Session } from "@/types/habit";
import { getHabits, saveHabits, saveSession, updateStats, isToday } from "@/lib/storage";
import { Gradients, BorderRadius, Spacing, Colors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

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

  const isCountdown = countdownMinutes !== undefined && countdownMinutes > 0;
  const initialSeconds = isCountdown ? countdownMinutes * 60 : 0;
  
  const [isRunning, setIsRunning] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [countdownComplete, setCountdownComplete] = useState(false);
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
        if (isCountdown) {
          setRemainingSeconds((prev) => {
            if (prev <= 1) {
              if (intervalRef.current) {
                clearInterval(intervalRef.current);
              }
              setCountdownComplete(true);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isCountdown]);

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRunning(!isRunning);
  };

  const handleFinishPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowConfirmModal(true);
  };

  const handleConfirmFinish = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowConfirmModal(false);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    const minutes = Math.ceil(elapsedSeconds / 60);
    const sessionDate = startTimeRef.current.toISOString().split("T")[0];

    const newSession: Session = {
      id: Date.now().toString(),
      habitId: habit.id,
      startTime: startTimeRef.current.toISOString(),
      endTime: new Date().toISOString(),
      durationMinutes: minutes,
      date: sessionDate,
    };

    await saveSession(newSession);

    const habits = await getHabits();
    const updatedHabits = habits.map((h) => {
      if (h.id === habit.id) {
        const wasActiveToday = h.lastActiveDate && isToday(new Date(h.lastActiveDate));
        const wasActiveYesterday = h.lastActiveDate && 
          new Date(h.lastActiveDate).toDateString() === 
          new Date(Date.now() - 86400000).toDateString();

        return {
          ...h,
          totalSessions: h.totalSessions + 1,
          totalMinutes: h.totalMinutes + minutes,
          lastActiveDate: new Date().toISOString(),
          streak: wasActiveYesterday && !wasActiveToday ? h.streak + 1 : wasActiveToday ? h.streak : 1,
        };
      }
      return h;
    });

    await saveHabits(updatedHabits);
    await updateStats(minutes);

    navigation.goBack();
  };

  const handleCancelFinish = () => {
    setShowConfirmModal(false);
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

  const displayTime = isCountdown ? remainingSeconds : elapsedSeconds;
  const progress = isCountdown 
    ? (initialSeconds - remainingSeconds) / initialSeconds
    : Math.min(elapsedSeconds / 3600, 1);

  return (
    <LinearGradient
      colors={[Colors.dark.backgroundRoot, gradient[0], gradient[1]]}
      locations={[0, 0.6, 1]}
      style={styles.container}
    >
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable
          onPress={handleClose}
          style={styles.closeButton}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          testID="close-session-button"
        >
          <X size={24} color="#FFFFFF" strokeWidth={2.5} />
        </Pressable>
        
        {isCountdown ? (
          <View style={styles.countdownBadge}>
            <ThemedText style={styles.countdownBadgeText}>
              {countdownMinutes} min countdown
            </ThemedText>
          </View>
        ) : null}
      </View>

      <View style={styles.content}>
        <Animated.View style={[styles.progressWrapper, pulseAnimatedStyle]}>
          <CircularProgress 
            progress={progress} 
            color={countdownComplete ? Colors.dark.success : gradient[1]}
          >
            <ThemedText style={[
              styles.timer,
              countdownComplete && styles.timerComplete
            ]}>
              {formatTime(displayTime)}
            </ThemedText>
            <ThemedText style={styles.habitName}>{habit.name}</ThemedText>
          </CircularProgress>
        </Animated.View>

        <View style={styles.sessionInfo}>
          <ThemedText style={styles.sessionDate}>
            {formatStartTime(startTimeRef.current)}
          </ThemedText>
          <ThemedText style={styles.sessionNumber}>
            Session #{habit.totalSessions + 1}
          </ThemedText>
        </View>
      </View>

      <View style={[styles.controls, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <View style={styles.buttonRow}>
          <AnimatedPressable
            onPress={handleToggle}
            onPressIn={handlePauseButtonPressIn}
            onPressOut={handlePauseButtonPressOut}
            style={[styles.controlButton, styles.pauseButton, pauseButtonAnimatedStyle]}
            testID="toggle-session-button"
          >
            {isRunning ? (
              <>
                <Pause size={22} color="#FFFFFF" fill="#FFFFFF" />
                <ThemedText style={styles.controlButtonText}>PAUSE</ThemedText>
              </>
            ) : (
              <>
                <Play size={22} color="#FFFFFF" fill="#FFFFFF" />
                <ThemedText style={styles.controlButtonText}>RESUME</ThemedText>
              </>
            )}
          </AnimatedPressable>

          <AnimatedPressable
            onPress={handleFinishPress}
            onPressIn={handleFinishButtonPressIn}
            onPressOut={handleFinishButtonPressOut}
            style={[styles.controlButton, styles.finishButton, finishButtonAnimatedStyle]}
            testID="finish-session-button"
          >
            <Check size={22} color="#FFFFFF" strokeWidth={3} />
            <ThemedText style={styles.controlButtonText}>FINISH</ThemedText>
          </AnimatedPressable>
        </View>
      </View>

      <ConfirmModal
        visible={showConfirmModal}
        title="Finish Session?"
        message={`You've been working for ${formatTime(elapsedSeconds)}. Are you sure you want to end this session?`}
        confirmText="Yes, Finish"
        cancelText="Keep Going"
        onConfirm={handleConfirmFinish}
        onCancel={handleCancelFinish}
        confirmColor={Colors.dark.success}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    zIndex: 10,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  countdownBadge: {
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  countdownBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.8)",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  progressWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  timer: {
    fontSize: 38,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  timerComplete: {
    color: Colors.dark.success,
  },
  habitName: {
    fontSize: 15,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.8)",
  },
  sessionInfo: {
    marginTop: Spacing.xl,
    alignItems: "center",
  },
  sessionDate: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: Spacing.xs,
  },
  sessionNumber: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.5)",
  },
  controls: {
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  controlButton: {
    flex: 1,
    height: 52,
    borderRadius: BorderRadius.full,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
  },
  pauseButton: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  finishButton: {
    backgroundColor: "#22C55E",
    shadowColor: "#22C55E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  controlButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
});
