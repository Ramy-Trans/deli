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
    ? "https://{s}.basemaps.cartocdn.com/dark_matter_retina/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_retina/{z}/{x}/{y}{r}.png";

  const bgColor = isDark ? "#0D1B2A" : "#f0f4f8";
  const routeJson = JSON.stringify(routeCoords);
  const driverLatStr = driverLat !== null ? String(driverLat) : "null";
  const driverLngStr = driverLng !== null ? String(driverLng) : "null";
  const deliveryLatStr = deliveryLat !== null ? String(deliveryLat) : "null";
  const deliveryLngStr = deliveryLng !== null ? String(deliveryLng) : "null";

  const restSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='52' viewBox='0 0 44 52'>
    <filter id='s'><feDropShadow dx='0' dy='2' stdDeviation='3' flood-color='rgba(0,0,0,0.4)'/></filter>
    <g filter='url(#s)'>
      <circle cx='22' cy='20' r='18' fill='${ocean}'/>
      <path d='M22 38 L16 28 Q4 28 4 20 Q4 4 22 4 Q40 4 40 20 Q40 28 28 28 Z' fill='${ocean}'/>
    </g>
    <text x='22' y='26' font-size='16' text-anchor='middle' fill='white'>🍴</text>
  </svg>`;

  const custSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='52' viewBox='0 0 44 52'>
    <filter id='s'><feDropShadow dx='0' dy='2' stdDeviation='3' flood-color='rgba(0,0,0,0.4)'/></filter>
    <g filter='url(#s)'>
      <circle cx='22' cy='20' r='18' fill='${aqua}'/>
      <path d='M22 38 L16 28 Q4 28 4 20 Q4 4 22 4 Q40 4 40 20 Q40 28 28 28 Z' fill='${aqua}'/>
    </g>
    <text x='22' y='26' font-size='16' text-anchor='middle' fill='white'>🏠</text>
  </svg>`;

  const riderSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'>
    <filter id='s'><feDropShadow dx='0' dy='2' stdDeviation='4' flood-color='rgba(0,0,0,0.5)'/></filter>
    <g filter='url(#s)'>
      <circle cx='24' cy='24' r='20' fill='${gold}' stroke='white' stroke-width='3'/>
    </g>
    <text x='24' y='31' font-size='20' text-anchor='middle' fill='white'>🏍</text>
  </svg>`;

  const encRest  = encodeURIComponent(restSvg);
  const encCust  = encodeURIComponent(custSvg);
  const encRider = encodeURIComponent(riderSvg);

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body, html { width: 100%; height: 100%; background: ${bgColor}; font-family: -apple-system, sans-serif; }
  #map { width: 100%; height: 100%; }
  .leaflet-control-attribution { display: none !important; }
  .leaflet-control-zoom { border: none !important; box-shadow: 0 2px 12px rgba(0,0,0,0.3) !important; border-radius: 10px !important; overflow: hidden; margin: 10px !important; }
  .leaflet-control-zoom a { background: ${isDark ? "#1a2e45" : "#fff"} !important; color: ${isDark ? "#fff" : "#0A1628"} !important; border: none !important; border-bottom: 1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"} !important; width: 30px !important; height: 30px !important; line-height: 30px !important; font-size: 16px !important; font-weight: 700 !important; }
  .leaflet-control-zoom a:last-child { border-bottom: none !important; }
  .leaflet-control-zoom a:hover { background: ${isDark ? "#243d57" : "#f0f4f8"} !important; }
  .leaflet-popup-content-wrapper { background: ${isDark ? "#162236" : "#fff"} !important; color: ${isDark ? "#fff" : "#0A1628"} !important; border-radius: 10px !important; box-shadow: 0 4px 20px rgba(0,0,0,0.3) !important; border: 1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"} !important; font-size: 12px !important; font-weight: 600 !important; padding: 0 !important; }
  .leaflet-popup-content { margin: 8px 12px !important; }
  .leaflet-popup-tip { background: ${isDark ? "#162236" : "#fff"} !important; }
  .pulse-ring { animation: pulseRing 1.6s ease-out infinite; }
  @keyframes pulseRing {
    0% { transform: scale(0.8); opacity: 1; }
    80% { transform: scale(2.4); opacity: 0; }
    100% { transform: scale(2.4); opacity: 0; }
  }
</style>
</head>
<body>
<div id="map"></div>
<script>
(function() {
  var map = L.map('map', {
    zoomControl: true,
    attributionControl: false,
    zoomSnap: 0.5,
    zoomDelta: 0.5,
  });

  map.zoomControl.setPosition('topright');

  L.tileLayer('${tileUrl}', { maxZoom: 19, subdomains: 'abcd', detectRetina: true }).addTo(map);

  var branchLatLng = [${branchLat}, ${branchLng}];
  var deliveryLatVal = ${deliveryLatStr};
  var deliveryLngVal = ${deliveryLngStr};
  var driverLatVal = ${driverLatStr};
  var driverLngVal = ${driverLngStr};

  var restIcon = L.divIcon({
    className: '',
    html: '<img src="data:image/svg+xml,' + '${encRest}' + '" width="44" height="52" />',
    iconSize: [44, 52], iconAnchor: [22, 50], popupAnchor: [0, -48],
  });
  var custIcon = L.divIcon({
    className: '',
    html: '<img src="data:image/svg+xml,' + '${encCust}' + '" width="44" height="52" />',
    iconSize: [44, 52], iconAnchor: [22, 50], popupAnchor: [0, -48],
  });
  var riderIcon = L.divIcon({
    className: '',
    html: '<div style="position:relative;width:48px;height:48px"><div class="pulse-ring" style="position:absolute;inset:4px;border-radius:50%;border:3px solid ${gold}"></div><img src="data:image/svg+xml,' + '${encRider}' + '" width="48" height="48" style="position:relative;z-index:1" /></div>',
    iconSize: [48, 48], iconAnchor: [24, 24], popupAnchor: [0, -28],
  });

  L.marker(branchLatLng, { icon: restIcon }).addTo(map).bindPopup('Sea Gull Restaurant');

  var customerLatLng = null;
  if (deliveryLatVal !== null && deliveryLngVal !== null) {
    customerLatLng = [deliveryLatVal, deliveryLngVal];
    L.marker(customerLatLng, { icon: custIcon }).addTo(map).bindPopup('Delivery Location');
  }

  window.riderMarker = null;
  if (driverLatVal !== null && driverLngVal !== null) {
    window.riderMarker = L.marker([driverLatVal, driverLngVal], { icon: riderIcon }).addTo(map).bindPopup('Your Rider');
  }

  var routeCoords = ${routeJson};
  if (routeCoords && routeCoords.length > 1) {
    L.polyline(routeCoords, {
      color: '${gold}', weight: 5, opacity: 0.9,
      lineJoin: 'round', lineCap: 'round',
    }).addTo(map);
    L.polyline(routeCoords, {
      color: 'white', weight: 1.5, opacity: 0.35,
      lineJoin: 'round', lineCap: 'round',
    }).addTo(map);
  } else if (customerLatLng) {
    L.polyline([branchLatLng, customerLatLng], {
      color: '${gold}', weight: 3.5, opacity: 0.55, dashArray: '10,10',
      lineJoin: 'round',
    }).addTo(map);
  }

  var boundsPoints = [branchLatLng];
  if (customerLatLng) boundsPoints.push(customerLatLng);
  if (driverLatVal !== null && driverLngVal !== null) boundsPoints.push([driverLatVal, driverLngVal]);

  if (boundsPoints.length === 1) {
    map.setView(branchLatLng, 15);
  } else {
    map.fitBounds(L.latLngBounds(boundsPoints), { padding: [52, 52], maxZoom: 16 });
  }

  function handleMessage(evt) {
    try {
      var data = JSON.parse(evt.data);
      if (data.type === 'updateDriver') {
        if (window.riderMarker) {
          window.riderMarker.setLatLng([data.lat, data.lng]);
        } else {
          window.riderMarker = L.marker([data.lat, data.lng], { icon: riderIcon }).addTo(map).bindPopup('Your Rider');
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
    height: 280,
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
