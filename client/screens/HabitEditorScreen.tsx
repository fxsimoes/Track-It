import React, { useState, useEffect } from "react";
import { StyleSheet, View, ScrollView, Pressable, TextInput, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Check, Trash2 } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Habit, HabitType } from "@/types/habit";
import { getHabits, saveHabits } from "@/lib/storage";
import { BorderRadius, Spacing, Colors } from "@/constants/theme";
import { useThemeContext } from "@/context/ThemeContext";
import { ICON_MAP, ICON_LIST } from "@/constants/icons";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const COLOR_PALETTE = [
  "#EC4899", "#F43F5E", "#EF4444", "#F97316", "#F59E0B", "#EAB308",
  "#84CC16", "#22C55E", "#10B981", "#14B8A6", "#06B6D4", "#0EA5E9",
  "#3B82F6", "#6366F1", "#8B5CF6", "#A855F7", "#D946EF", "#F472B6",
];

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "HabitEditor">;
type RouteProps = RouteProp<RootStackParamList, "HabitEditor">;

export default function HabitEditorScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { setHabitColor } = useThemeContext();

  const editingHabit = route.params?.habit;
  const isEditing = !!editingHabit;

  const [name, setName] = useState(editingHabit?.name || "");
  const [habitType, setHabitType] = useState<HabitType>(editingHabit?.type || "timed");
  const [selectedColor, setSelectedColor] = useState(editingHabit?.color || COLOR_PALETTE[0]);
  const [selectedIcon, setSelectedIcon] = useState(editingHabit?.icon || "star");

  useEffect(() => {
    navigation.setOptions({
      headerTitle: isEditing ? "Edit Habit" : "New Habit",
    });
  }, [navigation, isEditing]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Name Required", "Please enter a name for your habit.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const habits = await getHabits();

    if (isEditing) {
      const updatedHabits = habits.map((h) =>
        h.id === editingHabit.id
          ? { ...h, name: name.trim(), type: habitType, color: selectedColor, icon: selectedIcon }
          : h
      );
      await saveHabits(updatedHabits);
      setHabitColor(editingHabit.id, selectedColor);
    } else {
      const newHabit: Habit = {
        id: `custom-${Date.now()}`,
        name: name.trim(),
        track: "physical",
        type: habitType,
        icon: selectedIcon,
        color: selectedColor,
        streak: 0,
        totalMinutes: 0,
        totalSessions: 0,
        lastSessionDate: null,
      };
      await saveHabits([...habits, newHabit]);
      setHabitColor(newHabit.id, selectedColor);
    }

    navigation.goBack();
  };

  const handleDelete = async () => {
    if (!isEditing) return;

    Alert.alert(
      "Delete Habit",
      `Are you sure you want to delete "${editingHabit.name}"? This will also remove all associated session data.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            const habits = await getHabits();
            const filtered = habits.filter((h) => h.id !== editingHabit.id);
            await saveHabits(filtered);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const renderIconOption = (iconKey: string, index: number) => {
    const IconComponent = ICON_MAP[iconKey];
    const isSelected = selectedIcon === iconKey;

    return (
      <Pressable
        key={iconKey}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setSelectedIcon(iconKey);
        }}
        style={[
          styles.iconOption,
          { backgroundColor: isSelected ? selectedColor : Colors.dark.backgroundSecondary },
          isSelected && styles.iconOptionSelected,
        ]}
      >
        <IconComponent size={22} color="#FFFFFF" strokeWidth={2} />
      </Pressable>
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.dark.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing.xl + 80,
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View
        entering={FadeInDown.duration(400).springify()}
        style={styles.section}
      >
        <ThemedText style={styles.sectionTitle}>Name</ThemedText>
        <View style={styles.inputCard}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter habit name"
            placeholderTextColor={Colors.dark.textSecondary}
            style={styles.textInput}
            autoFocus={!isEditing}
          />
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(50).duration(400).springify()}
        style={styles.section}
      >
        <ThemedText style={styles.sectionTitle}>Type</ThemedText>
        <View style={styles.typeRow}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setHabitType("timed");
            }}
            style={[
              styles.typeOption,
              habitType === "timed" && { backgroundColor: selectedColor },
            ]}
          >
            <ThemedText style={styles.typeText}>Timed Session</ThemedText>
            <ThemedText style={styles.typeDescription}>Track time spent</ThemedText>
          </Pressable>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setHabitType("boolean");
            }}
            style={[
              styles.typeOption,
              habitType === "boolean" && { backgroundColor: selectedColor },
            ]}
          >
            <ThemedText style={styles.typeText}>Daily Check-in</ThemedText>
            <ThemedText style={styles.typeDescription}>Tap to complete</ThemedText>
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(100).duration(400).springify()}
        style={styles.section}
      >
        <ThemedText style={styles.sectionTitle}>Icon</ThemedText>
        <View style={styles.iconGrid}>
          {ICON_LIST.map((iconKey, index) => renderIconOption(iconKey, index))}
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(150).duration(400).springify()}
        style={styles.section}
      >
        <ThemedText style={styles.sectionTitle}>Color</ThemedText>
        <View style={styles.colorGrid}>
          {COLOR_PALETTE.map((color) => (
            <Pressable
              key={color}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedColor(color);
              }}
              style={[
                styles.colorOption,
                { backgroundColor: color },
                selectedColor === color && styles.colorOptionSelected,
              ]}
            >
              {selectedColor === color ? (
                <Check size={18} color="#FFFFFF" strokeWidth={3} />
              ) : null}
            </Pressable>
          ))}
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(200).duration(400).springify()}
        style={styles.previewSection}
      >
        <ThemedText style={styles.sectionTitle}>Preview</ThemedText>
        <View style={[styles.previewCard, { backgroundColor: selectedColor }]}>
          <View style={styles.previewIconWrapper}>
            {ICON_MAP[selectedIcon] ? (
              React.createElement(ICON_MAP[selectedIcon], { size: 28, color: "#FFFFFF", strokeWidth: 2 })
            ) : null}
          </View>
          <ThemedText style={styles.previewName}>{name || "Habit Name"}</ThemedText>
          <ThemedText style={styles.previewType}>
            {habitType === "timed" ? "Timed Session" : "Daily Check-in"}
          </ThemedText>
        </View>
      </Animated.View>

      {isEditing ? (
        <Animated.View
          entering={FadeInDown.delay(250).duration(400).springify()}
          style={styles.deleteSection}
        >
          <Pressable onPress={handleDelete} style={styles.deleteButton}>
            <Trash2 size={20} color="#EF4444" strokeWidth={2} />
            <ThemedText style={styles.deleteText}>Delete Habit</ThemedText>
          </Pressable>
        </Animated.View>
      ) : null}

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.md }]}>
        <Pressable
          onPress={handleSave}
          style={[styles.saveButton, { backgroundColor: selectedColor }]}
        >
          <Check size={22} color="#FFFFFF" strokeWidth={2.5} />
          <ThemedText style={styles.saveText}>{isEditing ? "Save Changes" : "Create Habit"}</ThemedText>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.sm,
  },
  inputCard: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
  },
  textInput: {
    fontSize: 16,
    color: "#FFFFFF",
    padding: Spacing.sm,
  },
  typeRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  typeOption: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    alignItems: "center",
  },
  typeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  typeDescription: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
  },
  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
  },
  iconOption: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  iconOptionSelected: {
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  previewSection: {
    marginBottom: Spacing.xl,
  },
  previewCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: "center",
  },
  previewIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  previewName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  previewType: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
  },
  deleteSection: {
    marginBottom: Spacing.xl,
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.lg,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.xl,
  },
  deleteText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#EF4444",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
  },
  saveText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
