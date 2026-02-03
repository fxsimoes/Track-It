import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import SessionScreen from "@/screens/SessionScreen";
import TrackDetailScreen from "@/screens/TrackDetailScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import HabitEditorScreen from "@/screens/HabitEditorScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { Habit } from "@/types/habit";

export type RootStackParamList = {
  Main: undefined;
  Session: { habit: Habit; countdownMinutes?: number };
  TrackDetail: { habitId: string };
  Settings: undefined;
  HabitEditor: { habit?: Habit };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Session"
        component={SessionScreen}
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
          animation: "fade",
        }}
      />
      <Stack.Screen
        name="TrackDetail"
        component={TrackDetailScreen}
        options={{
          headerTitle: "Track Details",
          animation: "slide_from_right",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerTitle: "Settings",
          animation: "slide_from_right",
        }}
      />
      <Stack.Screen
        name="HabitEditor"
        component={HabitEditorScreen}
        options={{
          headerTitle: "New Habit",
          animation: "slide_from_right",
        }}
      />
    </Stack.Navigator>
  );
}
