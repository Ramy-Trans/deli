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

const GMAPS_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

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

function generateGoogleMapsHtml(opts: {
  isDark: boolean;
  branchLat: number;
  branchLng: number;
  deliveryLat: number | null;
  deliveryLng: number | null;
  driverLat: number | null;
  driverLng: number | null;
  isActive: boolean;
  gold: string;
  ocean: string;
  aqua: string;
  apiKey: string;
}): string {
  const {
    isDark,
    branchLat,
    branchLng,
    deliveryLat,
    deliveryLng,
    driverLat,
    driverLng,
    isActive,
    gold,
    ocean,
    aqua,
    apiKey,
  } = opts;

  const bgColor = isDark ? "#0D1B2A" : "#f0f4f8";

  const darkStyles = JSON.stringify([
    { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
    { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#4b6878" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#304a57" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#98a5be" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#2c6675" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] },
    { featureType: "poi", elementType: "geometry", stylers: [{ color: "#283d6a" }] },
    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
    { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
  ]);

  const hasCust = deliveryLat !== null && deliveryLng !== null;
  const hasDriver = driverLat !== null && driverLng !== null;

  const custLatStr   = hasCust   ? String(deliveryLat)  : "null";
  const custLngStr   = hasCust   ? String(deliveryLng)  : "null";
  const driverLatStr = hasDriver ? String(driverLat)    : "null";
  const driverLngStr = hasDriver ? String(driverLng)    : "null";

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body, html { width:100%; height:100%; background:${bgColor}; }
  #map { width:100%; height:100%; }
  @keyframes pulseRing {
    0%   { transform:scale(0.85); opacity:1; }
    80%  { transform:scale(2.2); opacity:0; }
    100% { transform:scale(2.2); opacity:0; }
  }
  .rider-pulse { animation: pulseRing 1.6s ease-out infinite; }
</style>
</head>
<body>
<div id="map"></div>
<script>
var map, directionsService, directionsRenderer;
var branchMarker, custMarker, riderMarker;

var BRANCH = { lat: ${branchLat}, lng: ${branchLng} };
var CUST_LAT = ${custLatStr}, CUST_LNG = ${custLngStr};
var DRIVER_LAT = ${driverLatStr}, DRIVER_LNG = ${driverLngStr};
var IS_DARK = ${isDark};
var IS_ACTIVE = ${isActive};
var GOLD = '${gold}';
var OCEAN = '${ocean}';
var AQUA = '${aqua}';

function makeSvgUrl(svgStr) {
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svgStr);
}

function restaurantSvg() {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="56" viewBox="0 0 48 56">'
    + '<filter id="sh"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.45)"/></filter>'
    + '<g filter="url(#sh)">'
    + '<path d="M24 2 C12 2 4 10 4 20 C4 32 24 54 24 54 C24 54 44 32 44 20 C44 10 36 2 24 2Z" fill="' + OCEAN + '"/>'
    + '</g>'
    + '<circle cx="24" cy="20" r="11" fill="white" opacity="0.2"/>'
    + '<text x="24" y="26" font-size="16" text-anchor="middle" fill="white">🍴</text>'
    + '</svg>';
}

function customerSvg() {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="56" viewBox="0 0 48 56">'
    + '<filter id="sh"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.45)"/></filter>'
    + '<g filter="url(#sh)">'
    + '<path d="M24 2 C12 2 4 10 4 20 C4 32 24 54 24 54 C24 54 44 32 44 20 C44 10 36 2 24 2Z" fill="' + AQUA + '"/>'
    + '</g>'
    + '<circle cx="24" cy="20" r="11" fill="white" opacity="0.2"/>'
    + '<text x="24" y="26" font-size="16" text-anchor="middle" fill="white">🏠</text>'
    + '</svg>';
}

function riderSvgMarker() {
  return '<div style="position:relative;width:50px;height:50px">'
    + '<div class="rider-pulse" style="position:absolute;inset:4px;border-radius:50%;border:3px solid ' + GOLD + ';pointer-events:none"></div>'
    + '<svg xmlns=\\"http://www.w3.org/2000/svg\\" width=\\"50\\" height=\\"50\\" viewBox=\\"0 0 50 50\\" style=\\"position:relative\\">'
    + '<filter id=\\"sh\\"><feDropShadow dx=\\"0\\" dy=\\"2\\" stdDeviation=\\"4\\" flood-color=\\"rgba(0,0,0,0.5)\\"/></filter>'
    + '<circle cx=\\"25\\" cy=\\"25\\" r=\\"21\\" fill=\\"' + GOLD + '\\" stroke=\\"white\\" stroke-width=\\"3\\" filter=\\"url(#sh)\\"/>'
    + '<text x=\\"25\\" y=\\"32\\" font-size=\\"22\\" text-anchor=\\"middle\\" fill=\\"white\\">🏍</text>'
    + '</svg></div>';
}

function sendToRN(obj) {
  var msg = JSON.stringify(obj);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(msg);
}

function calcRoute(origin) {
  if (!directionsService || CUST_LAT === null) return;
  directionsService.route({
    origin: origin,
    destination: { lat: CUST_LAT, lng: CUST_LNG },
    travelMode: google.maps.TravelMode.DRIVING,
  }, function(result, status) {
    if (status === 'OK') {
      directionsRenderer.setDirections(result);
      var leg = result.routes[0].legs[0];
      sendToRN({ type: 'routeInfo', distance: leg.distance.text, duration: leg.duration.text, durationSeconds: leg.duration.value });
    }
  });
}

function initMap() {
  var mapOptions = {
    zoom: 14,
    center: BRANCH,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    zoomControl: true,
    zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_TOP },
    styles: IS_DARK ? ${darkStyles} : [],
  };
  map = new google.maps.Map(document.getElementById('map'), mapOptions);

  var restIcon = { url: makeSvgUrl(restaurantSvg()), scaledSize: new google.maps.Size(48, 56), anchor: new google.maps.Point(24, 56) };
  var custIcon = { url: makeSvgUrl(customerSvg()),    scaledSize: new google.maps.Size(48, 56), anchor: new google.maps.Point(24, 56) };

  branchMarker = new google.maps.Marker({ position: BRANCH, map: map, icon: restIcon, title: 'Sea Gull Restaurant', zIndex: 10 });
  branchMarker.addListener('click', function() { new google.maps.InfoWindow({ content: '<b style="color:#0A1628">Sea Gull Restaurant</b>' }).open(map, branchMarker); });

  if (CUST_LAT !== null) {
    custMarker = new google.maps.Marker({ position: { lat: CUST_LAT, lng: CUST_LNG }, map: map, icon: custIcon, title: 'Delivery Location', zIndex: 10 });
    custMarker.addListener('click', function() { new google.maps.InfoWindow({ content: '<b style="color:#0A1628">Your Location</b>' }).open(map, custMarker); });
  }

  if (IS_ACTIVE && DRIVER_LAT !== null) {
    var riderDiv = document.createElement('div');
    riderDiv.innerHTML = riderSvgMarker();
    riderMarker = new google.maps.Marker({
      position: { lat: DRIVER_LAT, lng: DRIVER_LNG }, map: map,
      title: 'Your Rider', zIndex: 20,
      icon: { url: makeSvgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50"><circle cx="25" cy="25" r="21" fill="' + GOLD + '" stroke="white" stroke-width="3"/><text x="25" y="32" font-size="22" text-anchor="middle" fill="white">🏍</text></svg>'), scaledSize: new google.maps.Size(50, 50), anchor: new google.maps.Point(25, 25) },
    });
  }

  directionsService = new google.maps.DirectionsService();
  directionsRenderer = new google.maps.DirectionsRenderer({
    suppressMarkers: true,
    polylineOptions: { strokeColor: GOLD, strokeWeight: 5, strokeOpacity: 0.9 },
  });
  directionsRenderer.setMap(map);

  var routeOrigin = (IS_ACTIVE && DRIVER_LAT !== null) ? { lat: DRIVER_LAT, lng: DRIVER_LNG } : BRANCH;
  if (CUST_LAT !== null) {
    calcRoute(routeOrigin);
    var bounds = new google.maps.LatLngBounds();
    bounds.extend(BRANCH);
    bounds.extend({ lat: CUST_LAT, lng: CUST_LNG });
    if (IS_ACTIVE && DRIVER_LAT !== null) bounds.extend({ lat: DRIVER_LAT, lng: DRIVER_LNG });
    map.fitBounds(bounds, 50);
  } else {
    map.setCenter(BRANCH);
    map.setZoom(15);
  }
}

function handleMessage(evt) {
  try {
    var data = JSON.parse(evt.data);
    if (data.type === 'updateDriver') {
      var pos = { lat: data.lat, lng: data.lng };
      if (riderMarker) {
        riderMarker.setPosition(pos);
      } else {
        riderMarker = new google.maps.Marker({
          position: pos, map: map, zIndex: 20,
          icon: { url: makeSvgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50"><circle cx="25" cy="25" r="21" fill="' + GOLD + '" stroke="white" stroke-width="3"/><text x="25" y="32" font-size="22" text-anchor="middle" fill="white">🏍</text></svg>'), scaledSize: new google.maps.Size(50, 50), anchor: new google.maps.Point(25, 25) },
        });
      }
      if (CUST_LAT !== null) calcRoute(pos);
    }
  } catch(e) {}
}

document.addEventListener('message', handleMessage);
window.addEventListener('message', handleMessage);
</script>
<script src="https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap" async defer></script>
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

  const [etaFromRoute, setEtaFromRoute]       = useState<string | null>(null);
  const [distFromRoute, setDistFromRoute]     = useState<string | null>(null);
  const [routeLoading, setRouteLoading]       = useState(true);

  const hasBranchCoords = branchLat != null && branchLng != null;
  const isActive = ["on_the_way", "near_customer"].includes(status);
  const isDelivered = status === "delivered";

  const driverLat = driverLocation?.latitude ?? riderInitialLat ?? null;
  const driverLng = driverLocation?.longitude ?? riderInitialLng ?? null;

  useEffect(() => {
    if (!driverLocation || !webViewRef.current) return;
    const js = `
      (function() {
        var evt = JSON.stringify({ type: 'updateDriver', lat: ${driverLocation.latitude}, lng: ${driverLocation.longitude} });
        document.dispatchEvent(new MessageEvent('message', { data: evt }));
        window.dispatchEvent(new MessageEvent('message', { data: evt }));
      })(); true;
    `;
    webViewRef.current.injectJavaScript(js);
  }, [driverLocation]);

  const htmlSource = useMemo(() => {
    if (!hasBranchCoords) return null;
    setRouteLoading(true);
    return generateGoogleMapsHtml({
      isDark,
      branchLat: branchLat!,
      branchLng: branchLng!,
      deliveryLat: deliveryLat ?? null,
      deliveryLng: deliveryLng ?? null,
      driverLat: isActive || isDelivered ? driverLat : null,
      driverLng: isActive || isDelivered ? driverLng : null,
      isActive,
      gold: colors.gold,
      ocean: colors.oceanBlue,
      aqua: colors.aqua,
      apiKey: GMAPS_KEY,
    });
  }, [
    isDark, branchLat, branchLng, deliveryLat, deliveryLng,
    colors.gold, colors.oceanBlue, colors.aqua, isActive, isDelivered,
  ]);

  const onMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "routeInfo") {
        setDistFromRoute(data.distance);
        setEtaFromRoute(data.duration);
        setRouteLoading(false);
      }
    } catch {}
  };

  const etaDisplay = isDelivered
    ? "Delivered!"
    : eta != null
      ? `${eta} min`
      : etaFromRoute ?? "—";

  const distDisplay = isDelivered ? "0.0 km" : distFromRoute ?? "—";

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
    <View style={[styles.container, { backgroundColor: isDark ? "#0D1B2A" : "#EAF4FF" }]}>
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
              allowsInlineMediaPlayback
              onMessage={onMessage}
              onLoad={() => setRouteLoading(false)}
              onError={() => setRouteLoading(false)}
            />
            {routeLoading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color={colors.gold} size="small" />
              </View>
            )}
          </>
        ) : (
          <View style={[styles.placeholder, { backgroundColor: isDark ? "#0D1B2A" : "#EAF4FF" }]}>
            <MaterialCommunityIcons name="map-outline" size={40} color={colors.textSecondary} />
            <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>
              {status === "preparing" || status === "accepted"
                ? "Map available when rider is on the way"
                : "Loading map..."}
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.infoRow, { borderTopColor: isDark ? "#1E3A5F" : "#D0E7F9" }]}>
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name="clock-outline" size={18} color={colors.gold} />
          <Text style={[styles.infoValue, { color: colors.text }]}>{etaDisplay}</Text>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>ETA</Text>
        </View>
        <View style={[styles.infoDivider, { backgroundColor: isDark ? "#1E3A5F" : "#D0E7F9" }]} />
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name="map-marker-distance" size={18} color={colors.gold} />
          <Text style={[styles.infoValue, { color: colors.text }]}>{distDisplay}</Text>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Distance</Text>
        </View>
        <View style={[styles.infoDivider, { backgroundColor: isDark ? "#1E3A5F" : "#D0E7F9" }]} />
        <View style={styles.infoItem}>
          <MaterialCommunityIcons name="speedometer" size={18} color={colors.gold} />
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {isActive ? "Live" : isDelivered ? "Done" : "—"}
          </Text>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Tracking</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 20, overflow: "hidden", marginHorizontal: 16, marginBottom: 16 },
  mapArea: { height: 280, position: "relative" },
  webview: { flex: 1, backgroundColor: "transparent" },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.15)" },
  placeholder: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  placeholderText: { fontSize: 13, fontWeight: "500", textAlign: "center", paddingHorizontal: 24 },
  infoRow: { flexDirection: "row", paddingVertical: 14, borderTopWidth: 1 },
  infoItem: { flex: 1, alignItems: "center", gap: 2 },
  infoValue: { fontSize: 15, fontWeight: "700" },
  infoLabel: { fontSize: 10, fontWeight: "500" },
  infoDivider: { width: 1, marginVertical: 4 },
});
