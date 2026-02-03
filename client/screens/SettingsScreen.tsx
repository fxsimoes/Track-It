import React from "react";
import { StyleSheet, View, ScrollView, Pressable, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { LinearGradient } from "expo-linear-gradient";
import { Check } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { useThemeContext, THEME_PRESETS } from "@/context/ThemeContext";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { currentTheme, useGradients, setTheme, setUseGradients } = useThemeContext();

  const handleThemePress = (themeId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTheme(themeId);
  };

  const handleGradientToggle = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUseGradients(value);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={FadeInDown.duration(400).springify()}>
        <ThemedText style={styles.sectionTitle}>Theme</ThemedText>
        <ThemedText style={styles.sectionSubtitle}>
          Choose a color scheme for your tracks
        </ThemedText>

        <View style={styles.themesGrid}>
          {THEME_PRESETS.map((theme, index) => {
            const isSelected = currentTheme.id === theme.id;
            return (
              <Animated.View
                key={theme.id}
                entering={FadeInDown.delay(100 + index * 50).duration(400).springify()}
              >
                <Pressable
                  onPress={() => handleThemePress(theme.id)}
                  style={[
                    styles.themeCard,
                    isSelected && styles.themeCardSelected,
                  ]}
                >
                  <View style={styles.themePreview}>
                    {useGradients ? (
                      <>
                        <LinearGradient
                          colors={theme.physical}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.colorDot}
                        />
                        <LinearGradient
                          colors={theme.flow}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.colorDot}
                        />
                        <LinearGradient
                          colors={theme.zen}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.colorDot}
                        />
                      </>
                    ) : (
                      <>
                        <View style={[styles.colorDot, { backgroundColor: theme.physical[1] }]} />
                        <View style={[styles.colorDot, { backgroundColor: theme.flow[1] }]} />
                        <View style={[styles.colorDot, { backgroundColor: theme.zen[1] }]} />
                      </>
                    )}
                  </View>
                  <ThemedText style={styles.themeName}>{theme.name}</ThemedText>
                  {isSelected ? (
                    <View style={styles.checkmark}>
                      <Check size={14} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : null}
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </Animated.View>

      <Animated.View 
        entering={FadeInDown.delay(400).duration(400).springify()}
        style={styles.toggleSection}
      >
        <ThemedText style={styles.sectionTitle}>Appearance</ThemedText>
        
        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <ThemedText style={styles.toggleLabel}>Use Gradients</ThemedText>
            <ThemedText style={styles.toggleDescription}>
              Enable gradient backgrounds on habit cards
            </ThemedText>
          </View>
          <Switch
            value={useGradients}
            onValueChange={handleGradientToggle}
            trackColor={{ false: Colors.dark.backgroundSecondary, true: currentTheme.physical[1] }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={styles.previewSection}>
          <ThemedText style={styles.previewLabel}>Preview</ThemedText>
          <View style={styles.previewCards}>
            {useGradients ? (
              <>
                <LinearGradient
                  colors={currentTheme.physical}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.previewCard}
                >
                  <ThemedText style={styles.previewCardText}>Fitness</ThemedText>
                </LinearGradient>
                <LinearGradient
                  colors={currentTheme.flow}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.previewCard}
                >
                  <ThemedText style={styles.previewCardText}>Focus</ThemedText>
                </LinearGradient>
                <LinearGradient
                  colors={currentTheme.zen}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.previewCard}
                >
                  <ThemedText style={styles.previewCardText}>Home</ThemedText>
                </LinearGradient>
              </>
            ) : (
              <>
                <View style={[styles.previewCard, { backgroundColor: currentTheme.physical[1] }]}>
                  <ThemedText style={styles.previewCardText}>Fitness</ThemedText>
                </View>
                <View style={[styles.previewCard, { backgroundColor: currentTheme.flow[1] }]}>
                  <ThemedText style={styles.previewCardText}>Focus</ThemedText>
                </View>
                <View style={[styles.previewCard, { backgroundColor: currentTheme.zen[1] }]}>
                  <ThemedText style={styles.previewCardText}>Home</ThemedText>
                </View>
              </>
            )}
          </View>
        </View>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.lg,
  },
  themesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  themeCard: {
    width: 100,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  themeCardSelected: {
    borderColor: "#FFFFFF",
  },
  themePreview: {
    flexDirection: "row",
    gap: 4,
    marginBottom: Spacing.sm,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  themeName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  checkmark: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#22C55E",
    justifyContent: "center",
    alignItems: "center",
  },
  toggleSection: {
    marginTop: Spacing.lg,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.md,
  },
  toggleInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  toggleDescription: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  previewSection: {
    marginTop: Spacing.xl,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.md,
  },
  previewCards: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  previewCard: {
    flex: 1,
    height: 60,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  previewCardText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
