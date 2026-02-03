import React from "react";
import { StyleSheet, View, Modal, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { BorderRadius, Spacing, Colors } from "@/constants/theme";

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmColor?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ConfirmModal({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  confirmColor = Colors.dark.success,
}: ConfirmModalProps) {
  const confirmScale = useSharedValue(1);
  const cancelScale = useSharedValue(1);

  const confirmAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: confirmScale.value }],
  }));

  const cancelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cancelScale.value }],
  }));

  const handleConfirmPressIn = () => {
    confirmScale.value = withSpring(0.95);
  };

  const handleConfirmPressOut = () => {
    confirmScale.value = withSpring(1);
  };

  const handleCancelPressIn = () => {
    cancelScale.value = withSpring(0.95);
  };

  const handleCancelPressOut = () => {
    cancelScale.value = withSpring(1);
  };

  const handleConfirm = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onConfirm();
  };

  const handleCancel = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          style={styles.container}
        >
          <ThemedText style={styles.title}>{title}</ThemedText>
          <ThemedText style={styles.message}>{message}</ThemedText>

          <View style={styles.buttonRow}>
            <AnimatedPressable
              onPress={handleCancel}
              onPressIn={handleCancelPressIn}
              onPressOut={handleCancelPressOut}
              style={[styles.button, styles.cancelButton, cancelAnimatedStyle]}
            >
              <ThemedText style={styles.cancelButtonText}>{cancelText}</ThemedText>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={handleConfirm}
              onPressIn={handleConfirmPressIn}
              onPressOut={handleConfirmPressOut}
              style={[
                styles.button,
                styles.confirmButton,
                { backgroundColor: confirmColor },
                confirmAnimatedStyle,
              ]}
            >
              <ThemedText style={styles.confirmButtonText}>{confirmText}</ThemedText>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  container: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: Spacing["2xl"],
    width: "100%",
    maxWidth: 340,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  message: {
    fontSize: 15,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.dark.text,
  },
  confirmButton: {},
  confirmButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
