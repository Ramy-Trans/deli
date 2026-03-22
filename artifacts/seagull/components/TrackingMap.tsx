import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants/colors";

const { width } = Dimensions.get("window");
const MAP_HEIGHT = 240;

interface DriverLocation {
  latitude: number;
  longitude: number;
  heading?: number;
}

interface TrackingMapProps {
  driverLocation?: DriverLocation | null;
  status: string;
  eta?: number;
  restaurantName?: string;
}

function interpolatePosition(
  from: { x: number; y: number },
  to: { x: number; y: number },
  t: number
) {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
  };
}

const RESTAURANT_POS = { x: 0.15, y: 0.65 };
const CUSTOMER_POS = { x: 0.82, y: 0.35 };

const STATUS_DRIVER_PROGRESS: Record<string, number> = {
  payment_pending: 0,
  accepted: 0,
  preparing: 0,
  ready: 0.08,
  rider_assigned: 0.15,
  picked_up: 0.3,
  on_the_way: 0.55,
  near_customer: 0.85,
  delivered: 1,
  cancelled: 0,
};

export default function TrackingMap({
  driverLocation,
  status,
  eta,
  restaurantName = "Sea Gull Restaurant",
}: TrackingMapProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const driverX = useRef(new Animated.Value(0)).current;
  const driverY = useRef(new Animated.Value(0)).current;

  const [progress, setProgress] = useState(STATUS_DRIVER_PROGRESS[status] ?? 0);

  useEffect(() => {
    const p = STATUS_DRIVER_PROGRESS[status] ?? 0;
    setProgress(p);
  }, [status]);

  const driverPos = interpolatePosition(RESTAURANT_POS, CUSTOMER_POS, progress);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.4,
          duration: 800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const mapW = width - 32;
  const restX = RESTAURANT_POS.x * mapW;
  const restY = RESTAURANT_POS.y * MAP_HEIGHT;
  const custX = CUSTOMER_POS.x * mapW;
  const custY = CUSTOMER_POS.y * MAP_HEIGHT;
  const drvX = driverPos.x * mapW;
  const drvY = driverPos.y * MAP_HEIGHT;

  const isActive = ["rider_assigned", "picked_up", "on_the_way", "near_customer"].includes(status);
  const isDelivered = status === "delivered";

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#0D1B2A" : "#EAF4FF" }]}>
      <View style={[styles.mapArea, { width: mapW }]}>
        <View style={StyleSheet.absoluteFill}>
          {[0.2, 0.4, 0.6, 0.8].map((v, i) => (
            <View
              key={i}
              style={[
                styles.gridLine,
                {
                  top: v * MAP_HEIGHT,
                  backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
                },
              ]}
            />
          ))}
          {[0.2, 0.4, 0.6, 0.8].map((v, i) => (
            <View
              key={`v${i}`}
              style={[
                styles.gridLineV,
                {
                  left: v * mapW,
                  backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
                },
              ]}
            />
          ))}
        </View>

        <View
          style={[
            styles.routeLine,
            {
              left: restX,
              top: restY,
              width: Math.hypot(custX - restX, custY - restY),
              transform: [
                {
                  rotate: `${Math.atan2(custY - restY, custX - restX) * (180 / Math.PI)}deg`,
                },
              ],
              backgroundColor: colors.oceanBlue + "40",
            },
          ]}
        />

        <View
          style={[
            styles.progressLine,
            {
              left: restX,
              top: restY,
              width: Math.hypot(drvX - restX, drvY - restY),
              transform: [
                {
                  rotate: `${Math.atan2(custY - restY, custX - restX) * (180 / Math.PI)}deg`,
                },
              ],
              backgroundColor: colors.gold,
            },
          ]}
        />

        <View style={[styles.markerContainer, { left: restX - 18, top: restY - 18 }]}>
          <View style={[styles.markerBg, { backgroundColor: colors.oceanBlue }]}>
            <MaterialCommunityIcons name="storefront" size={16} color="#fff" />
          </View>
          <Text style={[styles.markerLabel, { color: colors.textSecondary }]}>
            Restaurant
          </Text>
        </View>

        <View style={[styles.markerContainer, { left: custX - 18, top: custY - 22 }]}>
          <View style={[styles.markerBg, { backgroundColor: colors.aqua }]}>
            <MaterialCommunityIcons name="home" size={16} color="#fff" />
          </View>
          <Text style={[styles.markerLabel, { color: colors.textSecondary }]}>
            You
          </Text>
        </View>

        {isDelivered ? (
          <View style={[styles.markerContainer, { left: custX - 18, top: custY - 48 }]}>
            <View style={[styles.markerBg, { backgroundColor: colors.success ?? "#22C55E" }]}>
              <MaterialCommunityIcons name="check" size={16} color="#fff" />
            </View>
          </View>
        ) : isActive || status === "ready" ? (
          <View style={[styles.driverContainer, { left: drvX - 20, top: drvY - 20 }]}>
            <Animated.View
              style={[
                styles.driverPulse,
                {
                  backgroundColor: colors.gold + "40",
                  transform: [{ scale: pulseAnim }],
                },
              ]}
            />
            <View style={[styles.driverMarker, { backgroundColor: colors.gold }]}>
              <MaterialCommunityIcons name="bike" size={18} color={colors.navyDeep} />
            </View>
          </View>
        ) : null}
      </View>

      <View style={[styles.infoRow, { borderTopColor: isDark ? "#1E3A5F" : "#D0E7F9" }]}>
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name="clock-outline" size={18} color={colors.gold} />
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {isDelivered ? "Delivered!" : eta ? `${eta} min` : "—"}
          </Text>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            {isDelivered ? "Order complete" : "Estimated time"}
          </Text>
        </View>
        <View style={[styles.infoDivider, { backgroundColor: isDark ? "#1E3A5F" : "#D0E7F9" }]} />
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name="map-marker-distance" size={18} color={colors.gold} />
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {isDelivered ? "0.0 km" : isActive ? `${((1 - progress) * 3.2).toFixed(1)} km` : "—"}
          </Text>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            Distance away
          </Text>
        </View>
        <View style={[styles.infoDivider, { backgroundColor: isDark ? "#1E3A5F" : "#D0E7F9" }]} />
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name="speedometer" size={18} color={colors.gold} />
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {isActive ? "Live" : "—"}
          </Text>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            Tracking
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    overflow: "hidden",
    marginHorizontal: 16,
    marginBottom: 16,
  },
  mapArea: {
    height: MAP_HEIGHT,
    position: "relative",
  },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
  },
  gridLineV: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 1,
  },
  routeLine: {
    position: "absolute",
    height: 2,
    transformOrigin: "left center",
  },
  progressLine: {
    position: "absolute",
    height: 3,
    borderRadius: 2,
    transformOrigin: "left center",
  },
  markerContainer: {
    position: "absolute",
    alignItems: "center",
  },
  markerBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  markerLabel: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: "600",
  },
  driverContainer: {
    position: "absolute",
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  driverPulse: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  driverMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  infoRow: {
    flexDirection: "row",
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  infoItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "700",
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: "500",
  },
  infoDivider: {
    width: 1,
    marginVertical: 4,
  },
});
