import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ThemePreset {
  id: string;
  name: string;
  physical: [string, string];
  flow: [string, string];
  zen: [string, string];
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "vibrant",
    name: "Vibrant",
    physical: ["#4F46E5", "#EC4899"],
    flow: ["#10B981", "#06B6D4"],
    zen: ["#8B5CF6", "#F97316"],
  },
  {
    id: "neon",
    name: "Neon",
    physical: ["#FF0080", "#FF6B6B"],
    flow: ["#00D9FF", "#00FF94"],
    zen: ["#A855F7", "#FACC15"],
  },
  {
    id: "ocean",
    name: "Ocean",
    physical: ["#0EA5E9", "#38BDF8"],
    flow: ["#14B8A6", "#5EEAD4"],
    zen: ["#6366F1", "#818CF8"],
  },
  {
    id: "sunset",
    name: "Sunset",
    physical: ["#F97316", "#FBBF24"],
    flow: ["#EF4444", "#F472B6"],
    zen: ["#A855F7", "#EC4899"],
  },
  {
    id: "forest",
    name: "Forest",
    physical: ["#16A34A", "#4ADE80"],
    flow: ["#0D9488", "#2DD4BF"],
    zen: ["#84CC16", "#BEF264"],
  },
  {
    id: "monochrome",
    name: "Monochrome",
    physical: ["#525252", "#A3A3A3"],
    flow: ["#404040", "#737373"],
    zen: ["#3F3F46", "#71717A"],
  },
];

const THEME_STORAGE_KEY = "@vibe_tracker_theme";
const GRADIENT_STORAGE_KEY = "@vibe_tracker_gradient";

interface ThemeContextType {
  currentTheme: ThemePreset;
  useGradients: boolean;
  setTheme: (themeId: string) => void;
  setUseGradients: (value: boolean) => void;
  getTrackColors: (track: "physical" | "flow" | "zen") => [string, string];
  getTrackPrimaryColor: (track: "physical" | "flow" | "zen") => string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<ThemePreset>(THEME_PRESETS[0]);
  const [useGradients, setUseGradientsState] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [themeId, gradientSetting] = await Promise.all([
        AsyncStorage.getItem(THEME_STORAGE_KEY),
        AsyncStorage.getItem(GRADIENT_STORAGE_KEY),
      ]);
      
      if (themeId) {
        const found = THEME_PRESETS.find((t) => t.id === themeId);
        if (found) setCurrentTheme(found);
      }
      
      if (gradientSetting !== null) {
        setUseGradientsState(gradientSetting === "true");
      }
    } catch (error) {
      console.error("Error loading theme settings:", error);
    }
  };

  const setTheme = async (themeId: string) => {
    const found = THEME_PRESETS.find((t) => t.id === themeId);
    if (found) {
      setCurrentTheme(found);
      await AsyncStorage.setItem(THEME_STORAGE_KEY, themeId);
    }
  };

  const setUseGradients = async (value: boolean) => {
    setUseGradientsState(value);
    await AsyncStorage.setItem(GRADIENT_STORAGE_KEY, value.toString());
  };

  const getTrackColors = (track: "physical" | "flow" | "zen"): [string, string] => {
    return currentTheme[track];
  };

  const getTrackPrimaryColor = (track: "physical" | "flow" | "zen"): string => {
    return currentTheme[track][1];
  };

  return (
    <ThemeContext.Provider
      value={{
        currentTheme,
        useGradients,
        setTheme,
        setUseGradients,
        getTrackColors,
        getTrackPrimaryColor,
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
