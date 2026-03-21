import React, { useState } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, LayoutAnimation,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants/colors";

const FAQS = [
  {
    category: "Orders",
    icon: "package-variant",
    color: "#3B82F6",
    items: [
      { q: "How do I track my order?", a: "Once your order is confirmed and a rider is assigned, go to Orders tab → tap your order → you'll see a live map with your rider's location and real-time ETA." },
      { q: "Can I cancel my order?", a: "You can cancel your order within 2 minutes of placing it, as long as the restaurant hasn't started preparing it. Go to your order details and tap 'Cancel Order'." },
      { q: "What if I receive the wrong item?", a: "Contact us immediately via the 'Contact Us' page or call us. We'll send the correct item or issue a full refund within 24 hours." },
      { q: "How long does delivery take?", a: "Average delivery time is 30–45 minutes depending on your location and current kitchen load. Estimated time is shown at checkout." },
    ],
  },
  {
    category: "Payment",
    icon: "credit-card",
    color: "#22C55E",
    items: [
      { q: "What payment methods do you accept?", a: "We accept Cash on Delivery, Visa/Mastercard, Meeza cards, Fawry, Vodafone Cash, and InstaPay." },
      { q: "Is my card information secure?", a: "Absolutely. We use 256-bit SSL encryption. Your card data is never stored on our servers — we use PCI-compliant payment processors." },
      { q: "Can I get a refund?", a: "Refunds are processed within 3–5 business days for card payments. Cash refunds are handled by our support team directly." },
    ],
  },
  {
    category: "Loyalty Points",
    icon: "trophy",
    color: "#D4AF37",
    items: [
      { q: "How do I earn loyalty points?", a: "You earn 10 points for every EGP 100 spent. Points are credited automatically after your order is delivered." },
      { q: "How do I redeem points?", a: "At checkout, you'll see an option to use your points. 100 points = EGP 10 discount. Minimum redemption is 50 points." },
      { q: "Do points expire?", a: "Points are valid for 12 months from the date they were earned. You'll receive a reminder before they expire." },
    ],
  },
  {
    category: "Account",
    icon: "account",
    color: "#8B5CF6",
    items: [
      { q: "How do I change my phone number?", a: "For security reasons, phone number changes require identity verification. Please contact our support team to initiate this process." },
      { q: "How do I delete my account?", a: "You can request account deletion by contacting our support team. Please note this action is irreversible and all your data and points will be lost." },
    ],
  },
];

function FAQItem({ q, a, colors }: { q: string; a: string; colors: any }) {
  const [open, setOpen] = useState(false);
  return (
    <TouchableOpacity
      onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setOpen(!open); }}
      style={[styles.faqItem, { borderColor: colors.border }]}
      activeOpacity={0.8}
    >
      <View style={styles.faqRow}>
        <Text style={[styles.faqQ, { color: colors.text }]}>{q}</Text>
        <MaterialCommunityIcons name={open ? "chevron-up" : "chevron-down"} size={20} color={colors.textSecondary} />
      </View>
      {open && <Text style={[styles.faqA, { color: colors.textSecondary }]}>{a}</Text>}
    </TouchableOpacity>
  );
}

export default function HelpScreen() {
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
          <Text style={styles.headerTitle}>Help Center</Text>
          <View style={{ width: 40 }} />
        </View>
        <Text style={styles.headerSub}>Frequently Asked Questions</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}>
        <View style={[styles.searchHint, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <MaterialCommunityIcons name="magnify" size={18} color={colors.textSecondary} />
          <Text style={[styles.searchHintText, { color: colors.textSecondary }]}>
            Can't find what you're looking for?{" "}
            <Text style={{ color: colors.oceanBlue, fontWeight: "700" }} onPress={() => router.push("/settings/contact")}>
              Contact Us
            </Text>
          </Text>
        </View>

        {FAQS.map((cat) => (
          <View key={cat.category}>
            <View style={styles.catHeader}>
              <View style={[styles.catIcon, { backgroundColor: cat.color + "20" }]}>
                <MaterialCommunityIcons name={cat.icon as any} size={18} color={cat.color} />
              </View>
              <Text style={[styles.catTitle, { color: colors.text }]}>{cat.category}</Text>
            </View>
            <View style={[styles.catCard, { backgroundColor: colors.surface }]}>
              {cat.items.map((item, i) => (
                <FAQItem key={i} q={item.q} a={item.a} colors={colors} />
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.contactCard, { backgroundColor: colors.oceanBlue }]}
          onPress={() => router.push("/settings/contact")}
        >
          <MaterialCommunityIcons name="headset" size={28} color="#fff" />
          <View style={{ flex: 1 }}>
            <Text style={styles.contactTitle}>Still need help?</Text>
            <Text style={styles.contactDesc}>Our support team is available 10 AM – 10 PM daily</Text>
          </View>
          <MaterialCommunityIcons name="arrow-right" size={20} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 20, paddingHorizontal: 16 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", color: "#fff", fontSize: 18, fontWeight: "700" },
  headerSub: { color: "rgba(255,255,255,0.7)", fontSize: 13, textAlign: "center" },
  searchHint: { flexDirection: "row", gap: 10, padding: 14, borderRadius: 14, borderWidth: 1, alignItems: "center" },
  searchHintText: { flex: 1, fontSize: 13, lineHeight: 18 },
  catHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  catIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  catTitle: { fontSize: 15, fontWeight: "700" },
  catCard: { borderRadius: 16, overflow: "hidden" },
  faqItem: { padding: 14, borderBottomWidth: 1 },
  faqRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  faqQ: { flex: 1, fontSize: 14, fontWeight: "600", lineHeight: 20 },
  faqA: { fontSize: 13, lineHeight: 20, marginTop: 10 },
  contactCard: { flexDirection: "row", alignItems: "center", gap: 14, padding: 18, borderRadius: 16 },
  contactTitle: { color: "#fff", fontSize: 15, fontWeight: "700" },
  contactDesc: { color: "rgba(255,255,255,0.75)", fontSize: 12, marginTop: 2 },
});
