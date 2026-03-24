import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ActivityIndicator,
  Platform,
  SafeAreaView,
} from "react-native";
import { WebView } from "react-native-webview";
import * as Location from "expo-location";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants/colors";

interface LocationPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onAssign: (address: string, lat: number, lng: number) => void;
  initialLat?: number | null;
  initialLng?: number | null;
}

const GMAPS_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

function generatePickerHtml(opts: {
  isDark: boolean;
  centerLat: number;
  centerLng: number;
  aqua: string;
  gold: string;
  ocean: string;
  apiKey: string;
}): string {
  const { isDark, centerLat, centerLng, aqua, gold, apiKey } = opts;

  const bgColor = isDark ? "#0D1B2A" : "#EAF4FF";

  const darkStyles = JSON.stringify([
    { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#304a57" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#98a5be" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] },
    { featureType: "poi", elementType: "geometry", stylers: [{ color: "#283d6a" }] },
  ]);

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body, html { width:100%; height:100%; background:${bgColor}; overflow:hidden; }
  #map { width:100%; height:100%; }
  #crosshair {
    position:fixed; top:50%; left:50%; transform:translate(-50%,-50%);
    pointer-events:none; z-index:1000; width:56px; height:56px; opacity:0.5;
  }
  #crosshair::before, #crosshair::after {
    content:''; position:absolute; background:${gold};
  }
  #crosshair::before { top:50%; left:8px; right:8px; height:2px; margin-top:-1px; border-radius:1px; }
  #crosshair::after  { left:50%; top:8px; bottom:8px; width:2px; margin-left:-1px; border-radius:1px; }
  #crosshair-dot {
    position:fixed; top:50%; left:50%; transform:translate(-50%,-50%);
    pointer-events:none; z-index:1001;
    width:10px; height:10px; border-radius:50%;
    background:${gold}; box-shadow:0 0 0 3px rgba(255,255,255,0.7);
  }
</style>
</head>
<body>
<div id="crosshair"></div>
<div id="crosshair-dot"></div>
<div id="map"></div>
<script>
var map, marker;
var IS_DARK = ${isDark};

function pinSvg() {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="56" viewBox="0 0 44 56">'
    + '<filter id="sh"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="rgba(0,0,0,0.5)"/></filter>'
    + '<g filter="url(#sh)">'
    + '<path d="M22 2 C10 2 2 11 2 21 C2 34 22 54 22 54 C22 54 42 34 42 21 C42 11 34 2 22 2Z" fill="${aqua}"/>'
    + '</g>'
    + '<circle cx="22" cy="21" r="9" fill="white" opacity="0.9"/>'
    + '<circle cx="22" cy="21" r="5" fill="${aqua}"/>'
    + '</svg>';
}

function makeSvgUrl(svgStr) {
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svgStr);
}

function sendCoords(lat, lng) {
  if (window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'coords', lat: lat, lng: lng }));
  }
}

function initMap() {
  map = new google.maps.Map(document.getElementById('map'), {
    zoom: 16,
    center: { lat: ${centerLat}, lng: ${centerLng} },
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    zoomControl: true,
    zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_TOP },
    styles: IS_DARK ? ${darkStyles} : [],
    gestureHandling: 'greedy',
  });

  var pinIcon = {
    url: makeSvgUrl(pinSvg()),
    scaledSize: new google.maps.Size(44, 56),
    anchor: new google.maps.Point(22, 56),
  };

  marker = new google.maps.Marker({
    position: { lat: ${centerLat}, lng: ${centerLng} },
    map: map,
    draggable: true,
    icon: pinIcon,
    title: 'Delivery Location',
    animation: google.maps.Animation.DROP,
  });

  marker.addListener('dragend', function() {
    var pos = marker.getPosition();
    sendCoords(pos.lat(), pos.lng());
  });

  map.addListener('click', function(e) {
    marker.setPosition(e.latLng);
    sendCoords(e.latLng.lat(), e.latLng.lng());
  });

  sendCoords(${centerLat}, ${centerLng});
}

function handleMessage(evt) {
  try {
    var data = JSON.parse(evt.data);
    if (data.type === 'setCenter') {
      var pos = { lat: data.lat, lng: data.lng };
      marker.setPosition(pos);
      map.panTo(pos);
      sendCoords(data.lat, data.lng);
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

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const key = GMAPS_KEY;
    if (key) {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${key}&language=en&result_type=street_address|route|locality`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.status === "OK" && data.results?.length > 0) {
          const components = data.results[0].address_components as Array<{ long_name: string; types: string[] }>;
          const get = (...types: string[]) =>
            components.find((c) => types.some((t) => c.types.includes(t)))?.long_name;
          const parts: string[] = [];
          const route = get("route");
          const sublocality = get("sublocality_level_1", "sublocality", "neighborhood");
          const city = get("locality", "administrative_area_level_2");
          if (route) parts.push(route);
          if (sublocality) parts.push(sublocality);
          if (city) parts.push(city);
          if (parts.length > 0) return parts.join(", ");
          return data.results[0].formatted_address?.split(",").slice(0, 3).join(",").trim() ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        }
      }
    }
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      { headers: { "Accept-Language": "en" } }
    );
    if (!res.ok) throw new Error("Failed");
    const data = await res.json();
    const a = data.address ?? {};
    const parts: string[] = [];
    if (a.road) parts.push(a.road);
    if (a.suburb || a.neighbourhood || a.quarter) parts.push(a.suburb || a.neighbourhood || a.quarter);
    if (a.city || a.town || a.village) parts.push(a.city || a.town || a.village);
    return parts.length > 0 ? parts.join(", ") : data.display_name?.split(",").slice(0, 3).join(",").trim() ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

export default function LocationPickerModal({
  visible,
  onClose,
  onAssign,
  initialLat,
  initialLng,
}: LocationPickerModalProps) {
  const { isDark } = useTheme();
  const colors = Colors[isDark ? "dark" : "light"];
  const webViewRef = useRef<WebView>(null);

  const [centerLat, setCenterLat] = useState<number>(30.0444);
  const [centerLng, setCenterLng] = useState<number>(31.2357);
  const [pinLat, setPinLat] = useState<number>(30.0444);
  const [pinLng, setPinLng] = useState<number>(31.2357);
  const [address, setAddress] = useState<string>("Detecting location...");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const geocodeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateAddress = useCallback(async (lat: number, lng: number) => {
    setGeocoding(true);
    const addr = await reverseGeocode(lat, lng);
    setAddress(addr);
    setGeocoding(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    setMapReady(false);

    if (initialLat && initialLng) {
      setCenterLat(initialLat);
      setCenterLng(initialLng);
      setPinLat(initialLat);
      setPinLng(initialLng);
      updateAddress(initialLat, initialLng);
    } else {
      detectGPS();
    }
  }, [visible]);

  const detectGPS = async () => {
    if (Platform.OS === "web") return;
    try {
      setGpsLoading(true);
      setAddress("Detecting location...");
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setAddress("Location permission denied");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = loc.coords;
      setCenterLat(latitude);
      setCenterLng(longitude);
      setPinLat(latitude);
      setPinLng(longitude);
      updateAddress(latitude, longitude);

      if (webViewRef.current) {
        const js = `
          window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ type: 'setCenter', lat: ${latitude}, lng: ${longitude} }) }));
          document.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ type: 'setCenter', lat: ${latitude}, lng: ${longitude} }) }));
          true;
        `;
        webViewRef.current.injectJavaScript(js);
      }
    } catch {
      setAddress("Could not detect location");
    } finally {
      setGpsLoading(false);
    }
  };

  const onMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "coords") {
        const { lat, lng } = data;
        setPinLat(lat);
        setPinLng(lng);

        if (geocodeTimer.current) clearTimeout(geocodeTimer.current);
        geocodeTimer.current = setTimeout(() => {
          updateAddress(lat, lng);
        }, 600);
      }
    } catch {}
  }, []);

  const htmlSource = mapReady === false ? null : null;

  const pickerHtml = generatePickerHtml({
    isDark,
    centerLat,
    centerLng,
    aqua: colors.aqua,
    gold: colors.gold,
    ocean: colors.oceanBlue,
    apiKey: GMAPS_KEY,
  });

  const handleAssign = () => {
    onAssign(address, pinLat, pinLng);
    onClose();
  };

  if (Platform.OS === "web") {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#0D1B2A" : "#F0F7FF" }]}>
        <View style={[styles.header, { backgroundColor: isDark ? "#0D1B2A" : "#F0F7FF", borderBottomColor: isDark ? "#1E3A5F" : "#D0E7F9" }]}>
          <Pressable onPress={onClose} style={styles.backBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Set Delivery Location</Text>
          <Pressable onPress={detectGPS} style={styles.gpsBtn} hitSlop={8} disabled={gpsLoading}>
            {gpsLoading ? (
              <ActivityIndicator size="small" color={colors.oceanBlue} />
            ) : (
              <MaterialCommunityIcons name="crosshairs-gps" size={22} color={colors.oceanBlue} />
            )}
          </Pressable>
        </View>

        <View style={styles.mapContainer}>
          <WebView
            ref={webViewRef}
            source={{ html: pickerHtml }}
            style={styles.webview}
            originWhitelist={["*"]}
            javaScriptEnabled
            domStorageEnabled
            mixedContentMode="always"
            onMessage={onMessage}
            onLoad={() => setMapReady(true)}
            onError={() => {}}
          />
        </View>

        <View style={[styles.bottomSheet, { backgroundColor: isDark ? "#0D1B2A" : "#fff", borderTopColor: isDark ? "#1E3A5F" : "#D0E7F9" }]}>
          <View style={styles.handleBar} />

          <Text style={[styles.bottomLabel, { color: colors.textSecondary }]}>Delivery address</Text>

          <View style={[styles.addressRow, { backgroundColor: isDark ? "#112233" : "#F0F7FF", borderColor: isDark ? "#1E3A5F" : "#D0E7F9" }]}>
            <Ionicons name="location" size={18} color={colors.aqua} />
            {geocoding ? (
              <ActivityIndicator size="small" color={colors.oceanBlue} style={{ flex: 1, marginLeft: 8 }} />
            ) : (
              <Text style={[styles.addressText, { color: colors.text }]} numberOfLines={2}>{address}</Text>
            )}
          </View>

          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Tap or drag the pin on the map to set your exact location
          </Text>

          <Pressable
            style={[styles.assignBtn, { backgroundColor: colors.aqua }]}
            onPress={handleAssign}
          >
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.assignBtnText}>Assign This Location</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },
  gpsBtn: {
    padding: 4,
    width: 32,
    alignItems: "center",
  },
  mapContainer: {
    flex: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: "transparent",
  },
  bottomSheet: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    gap: 10,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ccc",
    alignSelf: "center",
    marginBottom: 4,
  },
  bottomLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  hint: {
    fontSize: 12,
    textAlign: "center",
  },
  assignBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 4,
  },
  assignBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
