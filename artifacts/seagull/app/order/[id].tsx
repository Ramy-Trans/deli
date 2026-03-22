import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";
import TrackingMap from "@/components/TrackingMap";
import { LinearGradient } from "expo-linear-gradient";

const API_URL = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;

const STEP_STATUSES = ["accepted", "preparing", "ready", "on_the_way", "delivered"];

function StatusStep({ statusKey, current, isLast, colors, cfg }: {
  statusKey: string; current: string; isLast: boolean;
  colors: (typeof Colors)["light"];
  cfg: { label: string; icon: string; color: string; desc: string };
}) {
  const currentIdx = STEP_STATUSES.indexOf(current === "near_customer" ? "on_the_way" : current);
  const stepIdx = STEP_STATUSES.indexOf(statusKey);
  const isDone = stepIdx <= currentIdx;
  const isCurrent = STEP_STATUSES[currentIdx] === statusKey || (current === "near_customer" && statusKey === "on_the_way");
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
          backgroundColor: isDone ? cfg.color : colors.surface,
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
  const { token: authToken } = useAuth();
  const { t } = useLanguage();

  const STATUS_CONFIG: Record<string, { label: string; icon: string; color: string; desc: string }> = {
    payment_pending: { label: t.statusPaymentPendingLabel, icon: "credit-card-clock", color: "#F59E0B", desc: t.statusPaymentPendingDesc },
    accepted:        { label: t.statusOrderAcceptedLabel,  icon: "check-circle",       color: "#3B82F6", desc: t.statusOrderAcceptedDesc },
    preparing:       { label: t.statusBeingPreparedLabel,  icon: "chef-hat",           color: "#8B5CF6", desc: t.statusBeingPreparedDesc },
    ready:           { label: t.statusReadyForPickupLabel,  icon: "bag-checked",        color: "#06B6D4", desc: t.statusReadyForPickupDesc },
    on_the_way:      { label: t.statusOnTheWayLabel,       icon: "bike",               color: "#D4AF37", desc: t.statusOnTheWayDesc },
    near_customer:   { label: t.statusAlmostThereLabel,    icon: "map-marker-radius",  color: "#F97316", desc: t.statusAlmostThereDesc },
    delivered:       { label: t.statusDeliveredLabel,      icon: "check-decagram",     color: "#22C55E", desc: t.statusDeliveredDesc },
    cancelled:       { label: t.statusCancelledLabel,      icon: "close-circle",       color: "#EF4444", desc: t.statusCancelledDesc },
  };

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<string>("");
  const [eta, setEta] = useState<number | undefined>(undefined);
  const [driverLocation, setDriverLocation] = useState<any>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchOrder = async (quiet = false) => {
    try {
      if (!quiet) setLoading(true);
      const res = await fetch(`${API_URL}/api/orders/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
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
    let joined = false;
    const connect = () => {
      try {
        joined = false;
        const ws = new WebSocket(`${wsBase}/socket.io/?EIO=4&transport=websocket`);
        wsRef.current = ws;
        ws.onopen = () => {};
        ws.onmessage = (event) => {
          const text = event.data as string;
          // EIO4 open handshake
          if (text.startsWith("0")) { ws.send("40"); return; }
          // socket.io namespace connected → now join the order room
          if (text.startsWith("40") && !joined) {
            joined = true;
            ws.send(`42["join-order",${Number(id)}]`);
            return;
          }
          // heartbeat ping
          if (text === "2") { ws.send("3"); return; }
          // events
          if (text.startsWith("42")) {
            try {
              const [evtName, evtData] = JSON.parse(text.slice(2));
              if (evtName === "order-status") { setCurrentStatus(evtData.status); fetchOrder(true); }
              if (evtName === "driver-location") setDriverLocation(evtData);
              if (evtName === "eta-update") setEta(evtData.eta);
              if (evtName === "driver-assigned") fetchOrder(true);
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
      const res = await fetch(`${API_URL}/api/orders/${id}/simulate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) { const data = await res.json(); setCurrentStatus(data.status); fetchOrder(true); }
    } catch {}
  };

  const doCancel = async () => {
    setShowCancelConfirm(false);
    try {
      await fetch(`${API_URL}/api/orders/${id}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Cancelled by customer" }),
      });
      fetchOrder(true);
    } catch {}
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
        <Text style={{ color: colors.text }}>{t.orderNotFound}</Text>
      </View>
    );
  }

  const cfg = STATUS_CONFIG[currentStatus] ?? STATUS_CONFIG.accepted;
  const isActive = ["accepted", "preparing", "ready", "rider_assigned", "picked_up", "on_the_way", "near_customer"].includes(currentStatus);
  const canCancel = ["payment_pending", "accepted"].includes(currentStatus);
  const isDelivery = order.type === "delivery";
  const etaMinutes = eta ?? (order.estimatedDeliveryTime
    ? Math.max(0, Math.round((new Date(order.estimatedDeliveryTime).getTime() - Date.now()) / 60000))
    : undefined);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      <ConfirmModal
        visible={showCancelConfirm}
        title={t.cancelOrder}
        message={t.cancelOrderConfirm}
        confirmLabel={t.yesCancelOrder}
        cancelLabel={t.cancel}
        onConfirm={doCancel}
        onCancel={() => setShowCancelConfirm(false)}
        destructive
        colors={colors}
      />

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
          <View style={[styles.card, { backgroundColor: colors.surface, marginTop: isDelivery ? 0 : 16 }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{t.yourRider}</Text>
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

        <View style={[styles.card, { backgroundColor: colors.surface, marginTop: isDelivery && isActive ? 0 : 16 }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{t.orderProgress}</Text>
          <View style={{ marginTop: 8 }}>
            {STEP_STATUSES.map((s, i) => (
              <StatusStep
                key={s}
                statusKey={s}
                current={currentStatus}
                isLast={i === STEP_STATUSES.length - 1}
                colors={colors}
                cfg={STATUS_CONFIG[s] ?? STATUS_CONFIG.accepted}
              />
            ))}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{t.itemsOrdered}</Text>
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

        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{t.orderSummary}</Text>
          {[
            { key: t.subtotal, val: `EGP ${parseFloat(order.subtotal).toFixed(0)}`, isDiscount: false },
            parseFloat(order.deliveryFee ?? "0") > 0 && { key: t.deliveryFee, val: `EGP ${parseFloat(order.deliveryFee).toFixed(0)}`, isDiscount: false },
            parseFloat(order.tip ?? "0") > 0 && { key: t.tip, val: `EGP ${parseFloat(order.tip).toFixed(0)}`, isDiscount: false },
            parseFloat(order.discount ?? "0") > 0 && { key: t.discount, val: `-EGP ${parseFloat(order.discount).toFixed(0)}`, isDiscount: true },
          ].filter(Boolean).map((row: any) => (
            <View key={row.key} style={styles.summaryRow}>
              <Text style={[styles.summaryKey, { color: row.isDiscount ? "#22C55E" : colors.textSecondary }]}>{row.key}</Text>
              <Text style={[styles.summaryVal, { color: row.isDiscount ? "#22C55E" : colors.text }]}>{row.val}</Text>
            </View>
          ))}
          <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.totalKey, { color: colors.text }]}>{t.total}</Text>
            <Text style={[styles.totalVal, { color: colors.gold }]}>EGP {parseFloat(order.total).toFixed(0)}</Text>
          </View>
        </View>

        {order.deliveryAddress && (
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{t.deliveryAddress}</Text>
            <View style={styles.addressRow}>
              <MaterialCommunityIcons name="map-marker" size={20} color={colors.oceanBlue} />
              <Text style={[styles.addressText, { color: colors.textSecondary }]}>{order.deliveryAddress}</Text>
            </View>
            {order.deliveryNotes && (
              <Text style={[styles.notesText, { color: colors.textSecondary }]}>
                {t.noteLabel} {order.deliveryNotes}
              </Text>
            )}
          </View>
        )}

        {order.branch && (
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{t.branch}</Text>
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
          <TouchableOpacity style={[styles.cancelBtn, { borderColor: "#EF4444" }]} onPress={() => setShowCancelConfirm(true)}>
            <MaterialCommunityIcons name="close-circle-outline" size={20} color="#EF4444" />
            <Text style={styles.cancelText}>{t.cancelOrder}</Text>
          </TouchableOpacity>
        )}

        {currentStatus === "delivered" && (
          <View style={styles.actionsRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.oceanBlue }]} onPress={() => router.push("/(tabs)/menu")}>
              <MaterialCommunityIcons name="refresh" size={18} color="#fff" />
              <Text style={styles.actionText}>{t.reorder}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.gold }]} onPress={() => {}}>
              <MaterialCommunityIcons name="star-outline" size={18} color={colors.navyDeep} />
              <Text style={[styles.actionText, { color: colors.navyDeep }]}>{t.rate}</Text>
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
