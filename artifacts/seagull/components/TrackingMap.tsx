import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from "react-native";
import { WebView } from "react-native-webview";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants/colors";

const API_URL = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;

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
  branchLat?: number | null;
  branchLng?: number | null;
  deliveryLat?: number | null;
  deliveryLng?: number | null;
  riderInitialLat?: number | null;
  riderInitialLng?: number | null;
}

function generateLeafletHtml(opts: {
  isDark: boolean;
  branchLat: number;
  branchLng: number;
  deliveryLat: number | null;
  deliveryLng: number | null;
  driverLat: number | null;
  driverLng: number | null;
  routeCoords: [number, number][];
  gold: string;
  ocean: string;
  aqua: string;
}): string {
  const {
    isDark,
    branchLat,
    branchLng,
    deliveryLat,
    deliveryLng,
    driverLat,
    driverLng,
    routeCoords,
    gold,
    ocean,
    aqua,
  } = opts;

  const tileUrl = isDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

  const bgColor = isDark ? "#0D1B2A" : "#EAF4FF";
  const routeJson = JSON.stringify(routeCoords);
  const driverLatStr = driverLat !== null ? String(driverLat) : "null";
  const driverLngStr = driverLng !== null ? String(driverLng) : "null";
  const deliveryLatStr = deliveryLat !== null ? String(deliveryLat) : "null";
  const deliveryLngStr = deliveryLng !== null ? String(deliveryLng) : "null";

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body, html { width: 100%; height: 100%; background: ${bgColor}; }
  #map { width: 100%; height: 100%; }
  .custom-icon { display: flex; align-items: center; justify-content: center; border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,0.4); }
  .rest-icon { background: ${ocean}; width: 36px; height: 36px; border-radius: 18px; display:flex; align-items:center; justify-content:center; font-size:18px; line-height:36px; text-align:center; }
  .cust-icon { background: ${aqua}; width: 36px; height: 36px; border-radius: 18px; display:flex; align-items:center; justify-content:center; font-size:18px; line-height:36px; text-align:center; }
  .rider-icon { background: ${gold}; width: 40px; height: 40px; border-radius: 20px; display:flex; align-items:center; justify-content:center; font-size:20px; line-height:40px; text-align:center; animation: pulse 1.5s infinite; }
  @keyframes pulse {
    0% { box-shadow: 0 0 0 0 ${gold}80; }
    70% { box-shadow: 0 0 0 12px transparent; }
    100% { box-shadow: 0 0 0 0 transparent; }
  }
  .leaflet-control-attribution { display: none; }
</style>
</head>
<body>
<div id="map"></div>
<script>
(function() {
  var map = L.map('map', { zoomControl: false, attributionControl: false });

  L.tileLayer('${tileUrl}', { maxZoom: 19, subdomains: 'abcd' }).addTo(map);

  var branchLatLng = [${branchLat}, ${branchLng}];
  var deliveryLatVal = ${deliveryLatStr};
  var deliveryLngVal = ${deliveryLngStr};
  var driverLatVal = ${driverLatStr};
  var driverLngVal = ${driverLngStr};

  var restDiv = L.divIcon({ className: '', html: '<div class="rest-icon">🍽️</div>', iconSize: [36,36], iconAnchor: [18,18] });
  var custDiv = L.divIcon({ className: '', html: '<div class="cust-icon">🏠</div>', iconSize: [36,36], iconAnchor: [18,18] });
  var riderDiv = L.divIcon({ className: '', html: '<div class="rider-icon">🏍️</div>', iconSize: [40,40], iconAnchor: [20,20] });

  L.marker(branchLatLng, { icon: restDiv }).addTo(map).bindTooltip('Restaurant', { permanent: false, direction: 'top' });

  var customerLatLng = null;
  if (deliveryLatVal !== null && deliveryLngVal !== null) {
    customerLatLng = [deliveryLatVal, deliveryLngVal];
    L.marker(customerLatLng, { icon: custDiv }).addTo(map).bindTooltip('Your location', { permanent: false, direction: 'top' });
  }

  window.riderMarker = null;
  if (driverLatVal !== null && driverLngVal !== null) {
    window.riderMarker = L.marker([driverLatVal, driverLngVal], { icon: riderDiv }).addTo(map).bindTooltip('Rider', { permanent: false, direction: 'top' });
  }

  var routeCoords = ${routeJson};
  if (routeCoords && routeCoords.length > 1) {
    L.polyline(routeCoords, { color: '${gold}', weight: 5, opacity: 0.85, lineJoin: 'round' }).addTo(map);
  } else if (customerLatLng) {
    L.polyline([branchLatLng, customerLatLng], { color: '${gold}', weight: 4, opacity: 0.5, dashArray: '8,8' }).addTo(map);
  }

  var boundsPoints = [branchLatLng];
  if (customerLatLng) boundsPoints.push(customerLatLng);
  if (driverLatVal !== null && driverLngVal !== null) boundsPoints.push([driverLatVal, driverLngVal]);

  if (boundsPoints.length === 1) {
    map.setView(branchLatLng, 15);
  } else {
    map.fitBounds(L.latLngBounds(boundsPoints), { padding: [40, 40] });
  }

  function handleMessage(evt) {
    try {
      var data = JSON.parse(evt.data);
      if (data.type === 'updateDriver') {
        if (window.riderMarker) {
          window.riderMarker.setLatLng([data.lat, data.lng]);
        } else {
          window.riderMarker = L.marker([data.lat, data.lng], { icon: riderDiv }).addTo(map).bindTooltip('Rider', { permanent: false, direction: 'top' });
        }
      }
    } catch(e) {}
  }

  document.addEventListener('message', handleMessage);
  window.addEventListener('message', handleMessage);
})();
</script>
</body>
</html>`;
}

export default function TrackingMap({
  driverLocation,
  status,
  eta,
  restaurantName = "Sea Gull Restaurant",
  branchLat,
  branchLng,
  deliveryLat,
  deliveryLng,
  riderInitialLat,
  riderInitialLng,
}: TrackingMapProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const webViewRef = useRef<WebView>(null);

  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [routeDistance, setRouteDistance] = useState<number | null>(null);
  const [routeDuration, setRouteDuration] = useState<number | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);

  const hasBranchCoords = branchLat != null && branchLng != null;
  const hasDeliveryCoords = deliveryLat != null && deliveryLng != null;
  const hasAllCoords = hasBranchCoords && hasDeliveryCoords;

  const isActive = ["on_the_way", "near_customer"].includes(status);
  const isDelivered = status === "delivered";

  useEffect(() => {
    if (!hasAllCoords) return;
    setRouteLoading(true);

    fetch(
      `${API_URL}/api/route?fromLat=${branchLat}&fromLng=${branchLng}&toLat=${deliveryLat}&toLng=${deliveryLng}`
    )
      .then((r) => r.json())
      .then((d) => {
        if (d.coordinates && d.coordinates.length > 1) {
          setRouteCoords(d.coordinates);
        }
        if (d.distance != null) setRouteDistance(d.distance);
        if (d.duration != null) setRouteDuration(d.duration);
      })
      .catch(() => {})
      .finally(() => setRouteLoading(false));
  }, [branchLat, branchLng, deliveryLat, deliveryLng]);

  useEffect(() => {
    if (!driverLocation || !webViewRef.current) return;
    const js = `
      (function() {
        var evt = { data: JSON.stringify({ type: 'updateDriver', lat: ${driverLocation.latitude}, lng: ${driverLocation.longitude} }) };
        document.dispatchEvent(new MessageEvent('message', { data: evt.data }));
        window.dispatchEvent(new MessageEvent('message', { data: evt.data }));
      })();
      true;
    `;
    webViewRef.current.injectJavaScript(js);
  }, [driverLocation]);

  const driverLat =
    driverLocation?.latitude ?? riderInitialLat ?? null;
  const driverLng =
    driverLocation?.longitude ?? riderInitialLng ?? null;

  const htmlSource = useMemo(() => {
    if (!hasBranchCoords) return null;
    return generateLeafletHtml({
      isDark,
      branchLat: branchLat!,
      branchLng: branchLng!,
      deliveryLat: deliveryLat ?? null,
      deliveryLng: deliveryLng ?? null,
      driverLat: isActive || isDelivered ? driverLat : null,
      driverLng: isActive || isDelivered ? driverLng : null,
      routeCoords,
      gold: colors.gold,
      ocean: colors.oceanBlue,
      aqua: colors.aqua,
    });
  }, [
    isDark,
    branchLat,
    branchLng,
    deliveryLat,
    deliveryLng,
    routeCoords,
    colors.gold,
    colors.oceanBlue,
    colors.aqua,
    isActive,
    isDelivered,
    driverLat,
    driverLng,
  ]);

  const distanceKm =
    routeDistance != null ? (routeDistance / 1000).toFixed(1) : null;
  const etaDisplay =
    eta != null
      ? `${eta} min`
      : routeDuration != null
        ? `${Math.ceil(routeDuration / 60)} min`
        : "—";
  const distDisplay = distanceKm ? `${distanceKm} km` : "—";

  if (Platform.OS === "web") {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? "#0D1B2A" : "#EAF4FF" }]}>
        <View style={[styles.mapArea, styles.placeholder, { backgroundColor: isDark ? "#0D1B2A" : "#EAF4FF" }]}>
          <MaterialCommunityIcons name="map-outline" size={40} color={colors.textSecondary} />
          <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>Live tracking map</Text>
        </View>
        <View style={[styles.infoRow, { borderTopColor: isDark ? "#1E3A5F" : "#D0E7F9" }]}>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="clock-outline" size={18} color={colors.gold} />
            <Text style={[styles.infoValue, { color: colors.text }]}>{etaDisplay}</Text>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>ETA</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#0D1B2A" : "#EAF4FF" },
      ]}
    >
      <View style={styles.mapArea}>
        {hasBranchCoords && htmlSource ? (
          <>
            <WebView
              ref={webViewRef}
              source={{ html: htmlSource }}
              style={styles.webview}
              scrollEnabled={false}
              bounces={false}
              originWhitelist={["*"]}
              javaScriptEnabled
              domStorageEnabled
              mixedContentMode="always"
              onError={() => {}}
            />
            {routeLoading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color={colors.gold} size="small" />
              </View>
            )}
          </>
        ) : (
          <View
            style={[
              styles.placeholder,
              { backgroundColor: isDark ? "#0D1B2A" : "#EAF4FF" },
            ]}
          >
            <MaterialCommunityIcons
              name="map-outline"
              size={40}
              color={colors.textSecondary}
            />
            <Text
              style={[styles.placeholderText, { color: colors.textSecondary }]}
            >
              {status === "preparing" || status === "accepted"
                ? "Map available when rider is on the way"
                : "Loading map..."}
            </Text>
          </View>
        )}
      </View>

      <View
        style={[
          styles.infoRow,
          { borderTopColor: isDark ? "#1E3A5F" : "#D0E7F9" },
        ]}
      >
        <View style={styles.infoItem}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={18}
            color={colors.gold}
          />
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {isDelivered ? "Delivered!" : etaDisplay}
          </Text>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            {isDelivered ? "Order complete" : "ETA"}
          </Text>
        </View>

        <View
          style={[
            styles.infoDivider,
            { backgroundColor: isDark ? "#1E3A5F" : "#D0E7F9" },
          ]}
        />

        <View style={styles.infoItem}>
          <MaterialCommunityIcons
            name="map-marker-distance"
            size={18}
            color={colors.gold}
          />
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {isDelivered ? "0.0 km" : distDisplay}
          </Text>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            Distance
          </Text>
        </View>

        <View
          style={[
            styles.infoDivider,
            { backgroundColor: isDark ? "#1E3A5F" : "#D0E7F9" },
          ]}
        />

        <View style={styles.infoItem}>
          <MaterialCommunityIcons
            name="speedometer"
            size={18}
            color={colors.gold}
          />
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {isActive ? "Live" : isDelivered ? "Done" : "—"}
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
    height: 240,
    position: "relative",
  },
  webview: {
    flex: 1,
    backgroundColor: "transparent",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.15)",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  placeholderText: {
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
    paddingHorizontal: 24,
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
