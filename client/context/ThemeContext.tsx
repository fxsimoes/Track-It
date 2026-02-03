import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Habit } from "@/types/habit";

const GRADIENT_STORAGE_KEY = "@vibe_tracker_gradient";
const HABIT_COLORS_KEY = "@vibe_tracker_habit_colors";

interface ThemeContextType {
  useGradients: boolean;
  habitColors: Record<string, string>;
  setUseGradients: (value: boolean) => void;
  setHabitColor: (habitId: string, color: string) => void;
  getHabitColor: (habitId: string) => string;
  getHabitGradient: (habitId: string) => [string, string];
  initializeHabitColors: (habits: Habit[]) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function generateGradientColor(baseColor: string): string {
  const hex = baseColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  
  const darkerR = Math.max(0, r - 60);
  const darkerG = Math.max(0, g - 60);
  const darkerB = Math.max(0, b - 60);
  
  return `#${darkerR.toString(16).padStart(2, "0")}${darkerG.toString(16).padStart(2, "0")}${darkerB.toString(16).padStart(2, "0")}`;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [useGradients, setUseGradientsState] = useState(true);
  const [habitColors, setHabitColors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [gradientSetting, colorsData] = await Promise.all([
        AsyncStorage.getItem(GRADIENT_STORAGE_KEY),
        AsyncStorage.getItem(HABIT_COLORS_KEY),
      ]);
      
      if (gradientSetting !== null) {
        setUseGradientsState(gradientSetting === "true");
      }
      
      if (colorsData) {
        setHabitColors(JSON.parse(colorsData));
      }
    } catch (error) {
      console.error("Error loading theme settings:", error);
    }
  };

  const setUseGradients = async (value: boolean) => {
    setUseGradientsState(value);
    await AsyncStorage.setItem(GRADIENT_STORAGE_KEY, value.toString());
  };

  const setHabitColor = async (habitId: string, color: string) => {
    const newColors = { ...habitColors, [habitId]: color };
    setHabitColors(newColors);
    await AsyncStorage.setItem(HABIT_COLORS_KEY, JSON.stringify(newColors));
  };

  const getHabitColor = (habitId: string): string => {
    return habitColors[habitId] || "#EC4899";
  };

  const getHabitGradient = (habitId: string): [string, string] => {
    const color = getHabitColor(habitId);
    const gradientStart = generateGradientColor(color);
    return [gradientStart, color];
  };

  const initializeHabitColors = (habits: Habit[]) => {
    const updates: Record<string, string> = { ...habitColors };
    let hasChanges = false;
    
    habits.forEach((habit) => {
      if (!updates[habit.id]) {
        updates[habit.id] = habit.color;
        hasChanges = true;
      }
    });
    
    if (hasChanges) {
      setHabitColors(updates);
      AsyncStorage.setItem(HABIT_COLORS_KEY, JSON.stringify(updates));
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        useGradients,
        habitColors,
        setUseGradients,
        setHabitColor,
        getHabitColor,
        getHabitGradient,
        initializeHabitColors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useThemeContext must be used within a ThemeProvider");
  }
  return context;
}
