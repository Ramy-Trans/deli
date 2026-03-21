import React from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants/colors";

const AWARDS = [
  { icon: "trophy", label: "Best Seafood Restaurant 2024", org: "Egypt Food Awards" },
  { icon: "star-circle", label: "5-Star Food Safety Rating", org: "Ministry of Health" },
  { icon: "heart", label: "Most Loved Restaurant", org: "Cairo Foodies 2023" },
];

const STATS = [
  { value: "25+", label: "Years of Excellence" },
  { value: "50K+", label: "Happy Customers" },
  { value: "3", label: "Premium Branches" },
  { value: "4.9", label: "Average Rating" },
];

export default function AboutScreen() {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      <LinearGradient colors={[colors.navyDeep, colors.oceanBlue]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>About Sea Gull</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.logoSection}>
          <Image
            source={require("@/assets/images/logo.png")}
            style={styles.logo}
            contentFit="contain"
          />
          <Text style={styles.logoTitle}>Sea Gull Restaurant</Text>
          <Text style={styles.logoTagline}>Egypt's Premier Seafood Experience</Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          {STATS.map((stat) => (
            <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.gold }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>Our Story</Text>
          <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
            Founded in 1999, Sea Gull Restaurant has been serving Cairo's finest seafood for over 25 years. 
            What started as a small family restaurant in Zamalek has grown into one of Egypt's most celebrated seafood destinations.
          </Text>
          <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
            Our chefs source the freshest daily catch directly from Egyptian fishermen in the Mediterranean and Red Sea, 
            ensuring every dish reflects the authentic flavors of the sea.
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>Our Values</Text>
          {[
            { icon: "fish", title: "Freshness First", desc: "Every ingredient is sourced daily from trusted suppliers and Egyptian fishermen." },
            { icon: "leaf", title: "Sustainability", desc: "We partner with sustainable fishing cooperatives to protect Egypt's marine ecosystem." },
            { icon: "heart", title: "Family Heritage", desc: "Three generations of culinary tradition, passed down with love and precision." },
            { icon: "shield-check", title: "Food Safety", desc: "We maintain the highest standards of food safety, certified by Egyptian health authorities." },
          ].map((item) => (
            <View key={item.title} style={styles.valueRow}>
              <View style={[styles.valueIcon, { backgroundColor: colors.gold + "20" }]}>
                <MaterialCommunityIcons name={item.icon as any} size={20} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.valueTitle, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.valueDesc, { color: colors.textSecondary }]}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>Awards & Recognition</Text>
          {AWARDS.map((award) => (
            <View key={award.label} style={[styles.awardRow, { borderColor: colors.border }]}>
              <MaterialCommunityIcons name={award.icon as any} size={22} color={colors.gold} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.awardName, { color: colors.text }]}>{award.label}</Text>
                <Text style={[styles.awardOrg, { color: colors.textSecondary }]}>{award.org}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>Follow Us</Text>
          <View style={styles.socialRow}>
            {[
              { icon: "instagram", color: "#E1306C", label: "@seagullrest", url: "https://instagram.com" },
              { icon: "facebook", color: "#1877F2", label: "Sea Gull Restaurant", url: "https://facebook.com" },
              { icon: "twitter", color: "#1DA1F2", label: "@seagullcairo", url: "https://twitter.com" },
            ].map((social) => (
              <TouchableOpacity
                key={social.label}
                style={[styles.socialBtn, { backgroundColor: social.color + "15", borderColor: social.color + "40" }]}
                onPress={() => Linking.openURL(social.url)}
              >
                <MaterialCommunityIcons name={social.icon as any} size={22} color={social.color} />
                <Text style={[styles.socialLabel, { color: colors.textSecondary }]}>{social.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.versionCard}>
          <Text style={[styles.versionText, { color: colors.textSecondary }]}>Sea Gull Restaurant App</Text>
          <Text style={[styles.versionNum, { color: colors.textSecondary }]}>Version 1.0.0 · Build 2024.1</Text>
          <Text style={[styles.versionCopy, { color: colors.textSecondary }]}>© 2024 Sea Gull Restaurant. All rights reserved.</Text>
          <View style={styles.legalRow}>
            <TouchableOpacity>
              <Text style={[styles.legalLink, { color: colors.oceanBlue }]}>Privacy Policy</Text>
            </TouchableOpacity>
            <Text style={{ color: colors.textSecondary }}>·</Text>
            <TouchableOpacity>
              <Text style={[styles.legalLink, { color: colors.oceanBlue }]}>Terms of Service</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 32, paddingHorizontal: 16 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", color: "#fff", fontSize: 18, fontWeight: "700" },
  logoSection: { alignItems: "center", gap: 8 },
  logo: { width: 80, height: 80, borderRadius: 40 },
  logoTitle: { color: "#fff", fontSize: 22, fontWeight: "800" },
  logoTagline: { color: "rgba(255,255,255,0.7)", fontSize: 13 },
  statsRow: { flexDirection: "row", gap: 10, padding: 16, paddingBottom: 4 },
  statCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 12, alignItems: "center" },
  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { fontSize: 10, textAlign: "center", marginTop: 2, fontWeight: "500" },
  section: { margin: 16, marginTop: 12, borderRadius: 16, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: "800", marginBottom: 14 },
  bodyText: { fontSize: 13, lineHeight: 20, marginBottom: 10 },
  valueRow: { flexDirection: "row", gap: 12, alignItems: "flex-start", marginBottom: 14 },
  valueIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  valueTitle: { fontSize: 14, fontWeight: "700", marginBottom: 2 },
  valueDesc: { fontSize: 12, lineHeight: 17 },
  awardRow: { flexDirection: "row", gap: 12, alignItems: "center", paddingVertical: 10, borderBottomWidth: 1 },
  awardName: { fontSize: 13, fontWeight: "600" },
  awardOrg: { fontSize: 12, marginTop: 1 },
  socialRow: { gap: 10 },
  socialBtn: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, borderWidth: 1, padding: 12 },
  socialLabel: { fontSize: 13 },
  versionCard: { alignItems: "center", gap: 4, padding: 24 },
  versionText: { fontSize: 14, fontWeight: "600" },
  versionNum: { fontSize: 12 },
  versionCopy: { fontSize: 11, marginTop: 4 },
  legalRow: { flexDirection: "row", gap: 8, marginTop: 4 },
  legalLink: { fontSize: 12, fontWeight: "600" },
});
