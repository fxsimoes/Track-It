import React from "react";
import { View, StyleSheet } from "react-native";
import { TrackType } from "@/types/habit";
import { useThemeContext } from "@/context/ThemeContext";
import { BorderRadius } from "@/constants/theme";

interface SquarePieDayProps {
  size: number;
  tracks: {
    physical: number;
    flow: number;
    zen: number;
  };
}

export function SquarePieDay({ size, tracks }: SquarePieDayProps) {
  const { getTrackPrimaryColor } = useThemeContext();
  
  const { physical, flow, zen } = tracks;
  const total = physical + flow + zen;
  
  if (total === 0) {
    return null;
  }

  const segments: { track: TrackType; value: number; color: string }[] = [];
  if (physical > 0) {
    segments.push({ track: "physical", value: physical, color: getTrackPrimaryColor("physical") });
  }
  if (flow > 0) {
    segments.push({ track: "flow", value: flow, color: getTrackPrimaryColor("flow") });
  }
  if (zen > 0) {
    segments.push({ track: "zen", value: zen, color: getTrackPrimaryColor("zen") });
  }

  if (segments.length === 1) {
    return (
      <View style={[styles.container, { width: size, height: size, backgroundColor: segments[0].color }]} />
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {segments.map((segment, index) => {
        const heightPercent = (segment.value / total) * 100;
        return (
          <View
            key={segment.track}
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
