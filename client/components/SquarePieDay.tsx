import React from "react";
import { View, StyleSheet } from "react-native";
import { BorderRadius } from "@/constants/theme";

interface SquarePieDayProps {
  size: number;
  segments: { habitId: string; minutes: number; color: string }[];
}

export function SquarePieDay({ size, segments }: SquarePieDayProps) {
  const total = segments.reduce((sum, s) => sum + s.minutes, 0);
  
  if (total === 0 || segments.length === 0) {
    return null;
  }

  if (segments.length === 1) {
    return (
      <View style={[styles.container, { width: size, height: size, backgroundColor: segments[0].color }]} />
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {segments.map((segment, index) => {
        const heightPercent = (segment.minutes / total) * 100;
        return (
          <View
            key={`${segment.habitId}-${index}`}
            style={{
              width: "100%",
              height: `${heightPercent}%`,
              backgroundColor: segment.color,
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
    flexDirection: "column",
  },
});
