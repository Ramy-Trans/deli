import React, { useState } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080";

const LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧", direction: "ltr" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇪🇬", direction: "rtl" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷", direction: "ltr" },
  { code: "de", name: "German", nativeName: "Deutsch", flag: "🇩🇪", direction: "ltr" },
];

export default function LanguageScreen() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const router = useRouter();
  const { token } = useAuth();
  const [selected, setSelected] = useState("en");
  const [saving, setSaving] = useState(false);

  const handleSelect = async (code: string) => {
    if (code === selected) return;
    if (code !== "en") {
      Alert.alert(
        "Coming Soon",
        `${LANGUAGES.find(l => l.code === code)?.name} translation is coming soon! The app currently works best in English.`,
        [{ text: "OK" }]
      );
      return;
    }
    setSaving(true);
    setSelected(code);
    try {
      if (token) {
        await fetch(`${API_URL}/api/users/me`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ preferredLanguage: code }),
        });
      }
    } catch {}
    setSaving(false);
    Alert.alert("Language Updated", "Your language preference has been saved.");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <LinearGradient colors={[colors.navyDeep, colors.oceanBlue]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Language</Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}>
        <View style={[styles.infoCard, { backgroundColor: colors.oceanBlue + "15", borderColor: colors.oceanBlue + "40" }]}>
          <MaterialCommunityIcons name="translate" size={20} color={colors.oceanBlue} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Select your preferred language. More languages will be available soon.
          </Text>
        </View>

        {LANGUAGES.map((lang) => {
          const isSelected = selected === lang.code;
          const isAvailable = lang.code === "en";
          return (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.langCard,
                {
                  backgroundColor: isSelected ? colors.oceanBlue + "15" : colors.surface,
                  borderColor: isSelected ? colors.oceanBlue : colors.border,
                  opacity: isAvailable ? 1 : 0.7,
                },
              ]}
              onPress={() => handleSelect(lang.code)}
              activeOpacity={0.75}
            >
              <Text style={styles.flag}>{lang.flag}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.langName, { color: colors.text }]}>{lang.name}</Text>
                <Text style={[styles.langNative, { color: colors.textSecondary }]}>{lang.nativeName}</Text>
              </View>
              <View style={styles.langRight}>
                {!isAvailable && (
                  <View style={[styles.soonBadge, { backgroundColor: colors.gold + "20" }]}>
                    <Text style={[styles.soonText, { color: colors.gold }]}>Soon</Text>
                  </View>
                )}
                {isSelected && (
                  <View style={[styles.checkCircle, { backgroundColor: colors.oceanBlue }]}>
                    <MaterialCommunityIcons name="check" size={14} color="#fff" />
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 20, paddingHorizontal: 16 },
  headerRow: { flexDirection: "row", alignItems: "center" },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", color: "#fff", fontSize: 18, fontWeight: "700" },
  infoCard: { flexDirection: "row", gap: 10, padding: 14, borderRadius: 14, borderWidth: 1, alignItems: "flex-start" },
  infoText: { flex: 1, fontSize: 13, lineHeight: 18 },
  langCard: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 16, borderWidth: 1.5, padding: 16 },
  flag: { fontSize: 32 },
  langName: { fontSize: 16, fontWeight: "700" },
  langNative: { fontSize: 13, marginTop: 2 },
  langRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  soonBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  soonText: { fontSize: 11, fontWeight: "700" },
  checkCircle: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
});
