import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "@/context/ThemeContext";
import { useGetOrder } from "@workspace/api-client-react";

const STATUS_STEPS = [
  { key: "placed", label: "Order Placed", icon: "receipt" },
  { key: "accepted", label: "Accepted", icon: "checkmark-circle" },
  { key: "preparing", label: "Preparing", icon: "restaurant" },
  { key: "on_the_way", label: "On the Way", icon: "bicycle" },
  { key: "delivered", label: "Delivered", icon: "home" },
];

const STATUS_STEP_MAP: Record<string, number> = {
  placed: 0,
  payment_pending: 0,
  payment_confirmed: 1,
  accepted: 1,
  preparing: 2,
  packed: 2,
  waiting_rider: 2,
  rider_assigned: 3,
  picked_up: 3,
  on_the_way: 3,
  near_customer: 3,
  arrived: 4,
  delivered: 4,
  completed: 4,
  cancelled: -1,
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data: order, isLoading } = useGetOrder(Number(id));

  if (isLoading || !order) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const currentStep = STATUS_STEP_MAP[order.status] ?? 0;
  const isCancelled = order.status === "cancelled";
  const isCompleted = ["delivered", "completed"].includes(order.status);

  const PAYMENT_METHOD_LABELS: Record<string, string> = {
    cash: "Cash on Delivery",
    visa: "Visa Card",
    mastercard: "Mastercard",
    meeza: "Meeza Card",
    fawry: "Fawry",
    vodafone_cash: "Vodafone Cash",
    orange_cash: "Orange Cash",
    instapay: "InstaPay",
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={[colors.headerBackground, colors.headerBackground]}
        style={[
          styles.header,
          { paddingTop: Platform.OS === "web" ? 67 : insets.top + 8 },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 100 : 100 + insets.bottom }}
      >
        {/* Order Number & Status */}
        <Animated.View entering={FadeInDown.springify()} style={styles.p16}>
          <View style={[styles.orderInfo, { backgroundColor: colors.surface }]}>
            <View>
              <Text style={[styles.orderNumber, { color: colors.text }]}>
                {order.orderNumber}
              </Text>
              <Text style={[styles.orderDate, { color: colors.textMuted }]}>
                {new Date(order.createdAt).toLocaleDateString("en-EG", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </Text>
            </View>
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: isCancelled
                    ? "#E8604C20"
                    : isCompleted
                    ? "#27AE6020"
                    : `${colors.primary}20`,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  {
                    color: isCancelled
                      ? "#E8604C"
                      : isCompleted
                      ? "#27AE60"
                      : colors.primary,
                  },
                ]}
              >
                {order.status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Tracking Stepper (skip if cancelled) */}
        {!isCancelled && (
          <Animated.View
            entering={FadeInDown.delay(100).springify()}
            style={[styles.trackingCard, { backgroundColor: colors.surface }]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Order Tracking
            </Text>
            {STATUS_STEPS.map((step, idx) => {
              const isActive = idx === currentStep;
              const isDone = idx < currentStep;
              return (
                <View key={step.key} style={styles.stepRow}>
                  <View style={styles.stepIconCol}>
                    <View
                      style={[
                        styles.stepIcon,
                        {
                          backgroundColor: isDone || isActive
                            ? colors.primary
                            : colors.surfaceSecondary,
                        },
                      ]}
                    >
                      <Ionicons
                        name={step.icon as any}
                        size={16}
                        color={isDone || isActive ? "#fff" : colors.textMuted}
                      />
                    </View>
                    {idx < STATUS_STEPS.length - 1 && (
                      <View
                        style={[
                          styles.stepLine,
                          { backgroundColor: idx < currentStep ? colors.primary : colors.border },
                        ]}
                      />
                    )}
                  </View>
                  <View style={styles.stepInfo}>
                    <Text
                      style={[
                        styles.stepLabel,
                        {
                          color: isActive
                            ? colors.primary
                            : isDone
                            ? colors.text
                            : colors.textMuted,
                          fontFamily: isActive
                            ? "Inter_700Bold"
                            : "Inter_500Medium",
                        },
                      ]}
                    >
                      {step.label}
                    </Text>
                    {isActive && (
                      <Text style={[styles.stepActive, { color: colors.textMuted }]}>
                        In progress...
                      </Text>
                    )}
                    {isDone && (
                      <Text style={[styles.stepDone, { color: "#27AE60" }]}>
                        Completed
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </Animated.View>
        )}

        {/* Rider Info (if assigned) */}
        {order.rider && (
          <Animated.View
            entering={FadeInDown.delay(150).springify()}
            style={[styles.riderCard, { backgroundColor: colors.surface }]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>Your Rider</Text>
            <View style={styles.riderInfo}>
              <LinearGradient
                colors={["#1A6FA8", "#0FBCD4"]}
                style={styles.riderAvatar}
              >
                <Text style={styles.riderAvatarText}>
                  {order.rider.name?.charAt(0) ?? "R"}
                </Text>
              </LinearGradient>
              <View style={styles.riderDetails}>
                <Text style={[styles.riderName, { color: colors.text }]}>
                  {order.rider.name}
                </Text>
                <Text style={[styles.riderPhone, { color: colors.textMuted }]}>
                  {order.rider.phone}
                </Text>
              </View>
              <Pressable style={[styles.callBtn, { backgroundColor: "#27AE6018" }]}>
                <Ionicons name="call" size={20} color="#27AE60" />
              </Pressable>
            </View>
          </Animated.View>
        )}

        {/* Order Items */}
        <Animated.View
          entering={FadeInDown.delay(200).springify()}
          style={[styles.itemsCard, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>Order Items</Text>
          {order.items?.map((item: any) => (
            <View key={item.id} style={styles.orderItem}>
              <View style={[styles.itemQtyBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.itemQtyText}>{item.quantity}x</Text>
              </View>
              <View style={styles.itemDetails}>
                <Text style={[styles.itemName, { color: colors.text }]}>
                  {item.productName}
                </Text>
                {item.variantName && (
                  <Text style={[styles.itemVariant, { color: colors.textMuted }]}>
                    {item.variantName}
                  </Text>
                )}
                {item.addOns?.length > 0 && (
                  <Text style={[styles.itemAddOns, { color: colors.textMuted }]}>
                    + {item.addOns.map((a: any) => a.name).join(", ")}
                  </Text>
                )}
              </View>
              <Text style={[styles.itemPrice, { color: colors.text }]}>
                EGP {(parseFloat(item.unitPrice) * item.quantity).toFixed(0)}
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* Payment Summary */}
        <Animated.View
          entering={FadeInDown.delay(250).springify()}
          style={[styles.summaryCard, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>Payment Summary</Text>
          {[
            { label: "Subtotal", value: `EGP ${parseFloat(order.subtotal ?? "0").toFixed(0)}` },
            { label: "Delivery fee", value: `EGP ${parseFloat(order.deliveryFee ?? "0").toFixed(0)}` },
            { label: "Service fee", value: `EGP ${parseFloat(order.serviceFee ?? "0").toFixed(0)}` },
            { label: "Tax", value: `EGP ${parseFloat(order.tax ?? "0").toFixed(0)}` },
          ].map(({ label, value }) => (
            <View key={label} style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{label}</Text>
              <Text style={[styles.summaryValue, { color: colors.text }]}>{value}</Text>
            </View>
          ))}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>
              EGP {parseFloat(order.total ?? "0").toFixed(0)}
            </Text>
          </View>
          <View style={styles.paymentMethod}>
            <Ionicons name="card" size={16} color={colors.textMuted} />
            <Text style={[styles.paymentMethodText, { color: colors.textSecondary }]}>
              Paid via {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}
            </Text>
          </View>
        </Animated.View>

        {/* CTA */}
        {isCompleted && (
          <Animated.View
            entering={FadeInDown.delay(300).springify()}
            style={styles.ctaRow}
          >
            <Pressable
              onPress={() => router.push("/(tabs)/menu")}
              style={[styles.reorderBtn, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="reload" size={18} color="#fff" />
              <Text style={styles.reorderBtnText}>Order Again</Text>
            </Pressable>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  p16: { padding: 16, paddingBottom: 0 },
  orderInfo: { borderRadius: 16, padding: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  orderNumber: { fontSize: 17, fontFamily: "Inter_700Bold" },
  orderDate: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  statusPill: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  statusPillText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  trackingCard: { margin: 16, borderRadius: 16, padding: 16, marginBottom: 0 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 16 },
  stepRow: { flexDirection: "row", marginBottom: 0 },
  stepIconCol: { alignItems: "center", width: 36 },
  stepIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  stepLine: { width: 2, flex: 1, minHeight: 20, marginVertical: 4 },
  stepInfo: { flex: 1, paddingLeft: 12, paddingBottom: 20, justifyContent: "center" },
  stepLabel: { fontSize: 14 },
  stepActive: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  stepDone: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  riderCard: { margin: 16, borderRadius: 16, padding: 16, marginBottom: 0 },
  riderInfo: { flexDirection: "row", alignItems: "center", gap: 12 },
  riderAvatar: { width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  riderAvatarText: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  riderDetails: { flex: 1 },
  riderName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  riderPhone: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  callBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  itemsCard: { margin: 16, borderRadius: 16, padding: 16, marginBottom: 0 },
  orderItem: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  itemQtyBadge: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  itemQtyText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 13 },
  itemDetails: { flex: 1 },
  itemName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  itemVariant: { fontSize: 12, fontFamily: "Inter_400Regular" },
  itemAddOns: { fontSize: 11, fontFamily: "Inter_400Regular" },
  itemPrice: { fontSize: 14, fontFamily: "Inter_700Bold" },
  summaryCard: { margin: 16, borderRadius: 16, padding: 16, marginBottom: 0 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  summaryLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  summaryValue: { fontSize: 14, fontFamily: "Inter_500Medium" },
  divider: { height: 1, marginVertical: 8 },
  totalLabel: { fontSize: 16, fontFamily: "Inter_700Bold" },
  totalValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  paymentMethod: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  paymentMethodText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  ctaRow: { padding: 16 },
  reorderBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 14, paddingVertical: 16 },
  reorderBtnText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 16 },
});
