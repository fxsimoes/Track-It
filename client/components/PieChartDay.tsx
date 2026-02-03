import React from "react";
import { View, StyleSheet } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { TrackType } from "@/types/habit";
import { useThemeContext } from "@/context/ThemeContext";

interface PieChartDayProps {
  size: number;
  tracks: {
    physical: number;
    flow: number;
    zen: number;
  };
}

function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

function describeArc(
  x: number,
  y: number,
  radius: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M", x, y,
    "L", start.x, start.y,
    "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
    "Z",
  ].join(" ");
}

export function PieChartDay({ size, tracks }: PieChartDayProps) {
  const { getTrackPrimaryColor } = useThemeContext();
  
  const { physical, flow, zen } = tracks;
  const total = physical + flow + zen;
  
  if (total === 0) {
    return null;
  }

  const center = size / 2;
  const radius = size / 2 - 1;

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
      <View style={[styles.container, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <Circle cx={center} cy={center} r={radius} fill={segments[0].color} />
        </Svg>
      </View>
    );
  }

  let currentAngle = 0;
  const paths = segments.map((segment) => {
    const angle = (segment.value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    return (
      <Path
        key={segment.track}
        d={describeArc(center, center, radius, startAngle, endAngle)}
        fill={segment.color}
      />
    );
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>{paths}</Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    borderRadius: 4,
    overflow: "hidden",
  },
});
