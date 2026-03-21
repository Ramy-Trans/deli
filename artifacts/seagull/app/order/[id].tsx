import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Alert,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import TrackingMap from "@/components/TrackingMap";
import { LinearGradient } from "expo-linear-gradient";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080";

const STATUS_CONFIG: Record<string, { label: string; icon: string; color: string; desc: string }> = {
  payment_pending: { label: "Payment Pending", icon: "credit-card-clock", color: "#F59E0B", desc: "Waiting for payment confirmation" },
  accepted: { label: "Order Accepted", icon: "check-circle", color: "#3B82F6", desc: "Restaurant has accepted your order" },
  preparing: { label: "Being Prepared", icon: "chef-hat", color: "#8B5CF6", desc: "The kitchen is working on your order" },
  ready: { label: "Ready for Pickup", icon: "bag-checked", color: "#06B6D4", desc: "Your order is ready and waiting for pickup" },
  on_the_way: { label: "On The Way", icon: "bike", color: "#D4AF37", desc: "Your rider is heading to you" },
  near_customer: { label: "Almost There!", icon: "map-marker-radius", color: "#F97316", desc: "Your rider is very close" },
  delivered: { label: "Delivered!", icon: "check-decagram", color: "#22C55E", desc: "Your order has been delivered. Enjoy!" },
  cancelled: { label: "Cancelled", icon: "close-circle", color: "#EF4444", desc: "This order was cancelled" },
};

const STEP_STATUSES = ["accepted", "preparing", "ready", "on_the_way", "delivered"];

function StatusStep({ status, current, isLast, colors }: {
  status: string; current: string; isLast: boolean; colors: (typeof Colors)["light"];
}) {
  const cfg = STATUS_CONFIG[status];
  const currentIdx = STEP_STATUSES.indexOf(current === "near_customer" ? "on_the_way" : current);
  const stepIdx = STEP_STATUSES.indexOf(status);
  const isDone = stepIdx <= currentIdx;
  const isCurrent = STEP_STATUSES[currentIdx] === status || (current === "near_customer" && status === "on_the_way");
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isCurrent) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isCurrent]);

  return (
    <View style={sStyles.row}>
      <View style={sStyles.iconCol}>
        <Animated.View style={[sStyles.circle, {
          backgroundColor: isDone ? cfg.color : colors.cardBackground,
          borderColor: isDone ? cfg.color : colors.border,
          transform: isCurrent ? [{ scale: pulseAnim }] : [],
        }]}>
          <MaterialCommunityIcons name={cfg.icon as any} size={18} color={isDone ? "#fff" : colors.textSecondary} />
        </Animated.View>
        {!isLast && <View style={[sStyles.line, { backgroundColor: isDone ? cfg.color + "80" : colors.border }]} />}
      </View>
      <View style={sStyles.textCol}>
        <Text style={[sStyles.label, { color: isDone ? colors.text : colors.textSecondary, fontWeight: isDone ? "700" : "400" }]}>
          {cfg.label}
        </Text>
        {isCurrent && <Text style={[sStyles.desc, { color: colors.textSecondary }]}>{cfg.desc}</Text>}
      </View>
    </View>
  );
}

const sStyles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  iconCol: { alignItems: "center", width: 40 },
  circle: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  line: { width: 2, flex: 1, minHeight: 20, marginVertical: 4 },
  textCol: { flex: 1, paddingTop: 8, paddingBottom: 12 },
  label: { fontSize: 15 },
  desc: { fontSize: 12, marginTop: 2 },
});

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const { getAuthToken } = useAuth();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<string>("");
  const [eta, setEta] = useState<number | undefined>(undefined);
  const [driverLocation, setDriverLocation] = useState<any>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchOrder = async (quiet = false) => {
    try {
      if (!quiet) setLoading(true);
      const token = await getAuthToken();
      const res = await fetch(`${API_URL}/api/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
        setCurrentStatus(data.status);
      }
    } catch {}
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { fetchOrder(); }, [id]);

  useEffect(() => {
    if (!id) return;
    const wsBase = API_URL.replace(/^http/, "ws");
    const connect = () => {
      try {
        const ws = new WebSocket(`${wsBase}/socket.io/?EIO=4&transport=websocket`);
        wsRef.current = ws;
        ws.onopen = () => ws.send(`42["join-order",${id}]`);
        ws.onmessage = (event) => {
          const text = event.data as string;
          if (text === "2") { ws.send("3"); return; }
          if (text.startsWith("42")) {
            try {
              const [evtName, evtData] = JSON.parse(text.slice(2));
              if (evtName === "order-status") { setCurrentStatus(evtData.status); fetchOrder(true); }
              if (evtName === "driver-location") setDriverLocation(evtData);
              if (evtName === "eta-update") setEta(evtData.eta);
            } catch {}
          }
        };
        ws.onclose = () => { reconnectRef.current = setTimeout(connect, 4000); };
        ws.onerror = () => ws.close();
      } catch {}
    };
    connect();
    return () => {
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
      wsRef.current?.close();
    };
  }, [id]);

  const handleSimulate = async () => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`${API_URL}/api/orders/${id}/simulate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) { const data = await res.json(); setCurrentStatus(data.status); fetchOrder(true); }
    } catch {}
  };

  const handleCancel = () => {
    Alert.alert("Cancel Order", "Are you sure you want to cancel this order?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes, Cancel", style: "destructive", onPress: async () => {
          try {
            const token = await getAuthToken();
            await fetch(`${API_URL}/api/orders/${id}/cancel`, {
              method: "POST",
              headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
              body: JSON.stringify({ reason: "Cancelled by customer" }),
            });
            fetchOrder(true);
          } catch {}
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color={colors.oceanBlue} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={{ color: colors.text }}>Order not found</Text>
      </View>
    );
  }

  const cfg = STATUS_CONFIG[currentStatus] ?? STATUS_CONFIG.accepted;
  const isActive = ["accepted", "preparing", "ready", "on_the_way", "near_customer"].includes(currentStatus);
  const canCancel = ["payment_pending", "accepted"].includes(currentStatus);
  const isDelivery = order.type === "delivery";
  const etaMinutes = eta ?? (order.estimatedDeliveryTime
    ? Math.max(0, Math.round((new Date(order.estimatedDeliveryTime).getTime() - Date.now()) / 60000))
    : undefined);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      <LinearGradient colors={[colors.navyDeep, colors.oceanBlue]} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.orderNumber}>{order.orderNumber}</Text>
            <Text style={styles.headerSub}>
              {new Date(order.createdAt).toLocaleDateString("en-EG", {
                day: "numeric", month: "short", year: "numeric",
                hour: "2-digit", minute: "2-digit",
              })}
            </Text>
          </View>
          {isActive && (
            <TouchableOpacity onPress={handleSimulate} style={styles.simulateBtn}>
              <MaterialCommunityIcons name="fast-forward" size={18} color={colors.gold} />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.statusBadge}>
          <View style={[styles.statusDot, { backgroundColor: cfg.color }]} />
          <Text style={styles.statusLabel}>{cfg.label}</Text>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrder(); }} tintColor={colors.oceanBlue} />
        }
      >
        {isDelivery && isActive && (
          <View style={{ marginTop: 16 }}>
            <TrackingMap driverLocation={driverLocation} status={currentStatus} eta={etaMinutes} />
          </View>
        )}

        {order.rider && isActive && (
          <View style={[styles.card, { backgroundColor: colors.cardBackground, marginTop: isDelivery ? 0 : 16 }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Your Rider</Text>
            <View style={styles.riderRow}>
              <View style={[styles.riderAvatar, { backgroundColor: colors.oceanBlue + "20" }]}>
                <MaterialCommunityIcons name="account" size={28} color={colors.oceanBlue} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.riderName, { color: colors.text }]}>{order.rider.name}</Text>
                <View style={styles.ratingRow}>
                  <MaterialCommunityIcons name="star" size={14} color={colors.gold} />
                  <Text style={[styles.riderRating, { color: colors.textSecondary }]}>
                    {order.rider.rating ?? "4.8"} · {order.rider.vehicleType ?? "Motorcycle"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={[styles.callBtn, { backgroundColor: colors.oceanBlue }]}>
                <MaterialCommunityIcons name="phone" size={20} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.callBtn, { backgroundColor: colors.navyDeep, marginLeft: 8 }]}>
                <MaterialCommunityIcons name="chat" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={[styles.card, { backgroundColor: colors.cardBackground, marginTop: isDelivery && isActive ? 0 : 16 }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Order Progress</Text>
          <View style={{ marginTop: 8 }}>
            {STEP_STATUSES.map((s, i) => (
              <StatusStep key={s} status={s} current={currentStatus} isLast={i === STEP_STATUSES.length - 1} colors={colors} />
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Items Ordered</Text>
          {(order.items ?? []).map((item: any, i: number) => (
            <View key={i} style={[styles.itemRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, marginTop: 12 }]}>
              <View style={[styles.qtyBadge, { backgroundColor: colors.oceanBlue }]}>
                <Text style={styles.qtyText}>{item.quantity}x</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemName, { color: colors.text }]}>{item.productName}</Text>
                {item.variantName && <Text style={[styles.itemSub, { color: colors.textSecondary }]}>{item.variantName}</Text>}
                {item.addOns?.length > 0 && (
                  <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                    + {Array.isArray(item.addOns) ? item.addOns.map((a: any) => a.name || a).join(", ") : ""}
                  </Text>
                )}
              </View>
              <Text style={[styles.itemPrice, { color: colors.text }]}>EGP {parseFloat(item.totalPrice).toFixed(0)}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Order Summary</Text>
          {[
            { key: "Subtotal", val: `EGP ${parseFloat(order.subtotal).toFixed(0)}`, color: colors.text },
            parseFloat(order.deliveryFee ?? "0") > 0 && { key: "Delivery Fee", val: `EGP ${parseFloat(order.deliveryFee).toFixed(0)}`, color: colors.text },
            parseFloat(order.tip ?? "0") > 0 && { key: "Tip", val: `EGP ${parseFloat(order.tip).toFixed(0)}`, color: colors.text },
            parseFloat(order.discount ?? "0") > 0 && { key: "Discount", val: `-EGP ${parseFloat(order.discount).toFixed(0)}`, color: "#22C55E" },
          ].filter(Boolean).map((row: any) => (
            <View key={row.key} style={styles.summaryRow}>
              <Text style={[styles.summaryKey, { color: row.color === "#22C55E" ? "#22C55E" : colors.textSecondary }]}>{row.key}</Text>
              <Text style={[styles.summaryVal, { color: row.color }]}>{row.val}</Text>
            </View>
          ))}
          <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.totalKey, { color: colors.text }]}>Total</Text>
            <Text style={[styles.totalVal, { color: colors.gold }]}>EGP {parseFloat(order.total).toFixed(0)}</Text>
          </View>
        </View>

        {order.deliveryAddress && (
          <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Delivery Address</Text>
            <View style={styles.addressRow}>
              <MaterialCommunityIcons name="map-marker" size={20} color={colors.oceanBlue} />
              <Text style={[styles.addressText, { color: colors.textSecondary }]}>{order.deliveryAddress}</Text>
            </View>
            {order.deliveryNotes && <Text style={[styles.notesText, { color: colors.textSecondary }]}>Note: {order.deliveryNotes}</Text>}
          </View>
        )}

        {order.branch && (
          <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Branch</Text>
            <View style={styles.addressRow}>
              <MaterialCommunityIcons name="storefront" size={20} color={colors.oceanBlue} />
              <View>
                <Text style={[styles.branchName, { color: colors.text }]}>{order.branch.name}</Text>
                <Text style={[styles.addressText, { color: colors.textSecondary }]}>{order.branch.address}</Text>
              </View>
            </View>
          </View>
        )}

        {canCancel && (
          <TouchableOpacity style={[styles.cancelBtn, { borderColor: "#EF4444" }]} onPress={handleCancel}>
            <MaterialCommunityIcons name="close-circle-outline" size={20} color="#EF4444" />
            <Text style={styles.cancelText}>Cancel Order</Text>
          </TouchableOpacity>
        )}

        {currentStatus === "delivered" && (
          <View style={styles.actionsRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.oceanBlue }]} onPress={() => router.push("/(tabs)/menu")}>
              <MaterialCommunityIcons name="refresh" size={18} color="#fff" />
              <Text style={styles.actionText}>Reorder</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.gold }]} onPress={() => {}}>
              <MaterialCommunityIcons name="star-outline" size={18} color={colors.navyDeep} />
              <Text style={[styles.actionText, { color: colors.navyDeep }]}>Rate</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { paddingTop: 56, paddingBottom: 20, paddingHorizontal: 16 },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  simulateBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  orderNumber: { color: "#fff", fontSize: 18, fontWeight: "700" },
  headerSub: { color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 2 },
  statusBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, alignSelf: "flex-start", gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { color: "#fff", fontSize: 13, fontWeight: "600" },
  card: { marginHorizontal: 16, marginBottom: 12, borderRadius: 16, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 12 },
  riderRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  riderAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  riderName: { fontSize: 15, fontWeight: "600" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 2 },
  riderRating: { fontSize: 12 },
  callBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  itemRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  qtyBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, minWidth: 32, alignItems: "center" },
  qtyText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  itemName: { fontSize: 14, fontWeight: "600" },
  itemSub: { fontSize: 12, marginTop: 2 },
  itemPrice: { fontSize: 14, fontWeight: "600" },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  summaryKey: { fontSize: 14 },
  summaryVal: { fontSize: 14, fontWeight: "500" },
  totalRow: { borderTopWidth: 1, paddingTop: 12, marginTop: 4, marginBottom: 0 },
  totalKey: { fontSize: 16, fontWeight: "700" },
  totalVal: { fontSize: 18, fontWeight: "700" },
  addressRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  addressText: { fontSize: 13, flex: 1, lineHeight: 18 },
  notesText: { fontSize: 13, marginTop: 8, fontStyle: "italic" },
  branchName: { fontSize: 14, fontWeight: "600" },
  cancelBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginHorizontal: 16, marginTop: 4, marginBottom: 12, borderWidth: 1.5, borderRadius: 16, paddingVertical: 14 },
  cancelText: { color: "#EF4444", fontSize: 15, fontWeight: "600" },
  actionsRow: { flexDirection: "row", gap: 12, marginHorizontal: 16, marginTop: 4 },
  actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingVertical: 14 },
  actionText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
