import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HallOfFameScreen from "@/screens/HallOfFameScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type StatsStackParamList = {
  HallOfFame: undefined;
};

const Stack = createNativeStackNavigator<StatsStackParamList>();

export default function StatsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="HallOfFame"
        component={HallOfFameScreen}
        options={{
          headerTitle: "Hall of Fame",
        }}
      />
    </Stack.Navigator>
  );
}
