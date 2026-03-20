import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
  Image,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

export default function AuthScreen() {
  const { colors } = useTheme();
  const { login } = useAuth();
  const insets = useSafeAreaInsets();

  const [phone, setPhone] = useState("+20");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<"phone" | "name">("phone");

  const handleContinue = async () => {
    const cleanPhone = phone.trim();
    if (!cleanPhone || cleanPhone.length < 8) {
      Alert.alert("Invalid Phone", "Please enter a valid phone number.");
      return;
    }

    if (step === "phone") {
      setStep("name");
      return;
    }

    if (!name.trim()) {
      Alert.alert("Name Required", "Please enter your name.");
      return;
    }

    setIsLoading(true);
    try {
      await login(cleanPhone, name.trim());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      Alert.alert("Error", "Failed to sign in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.headerBackground, colors.primary] as any}
        style={[
          styles.topSection,
          { paddingTop: Platform.OS === "web" ? 67 : insets.top + 20 },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.closeBtn}
        >
          <Ionicons name="close" size={24} color="rgba(255,255,255,0.8)" />
        </Pressable>

        <View style={styles.logoSection}>
          <Image
            source={require("@/assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>Sea Gull Restaurant</Text>
          <Text style={styles.tagline}>Fresh Seafood, Delivered to You</Text>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.formSection}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.formTitle, { color: colors.text }]}>
            {step === "phone" ? "Enter your phone number" : "What's your name?"}
          </Text>
          <Text style={[styles.formSubtitle, { color: colors.textMuted }]}>
            {step === "phone"
              ? "We'll use this to find or create your account"
              : "So we can personalize your experience"}
          </Text>

          {step === "phone" ? (
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.flagContainer}>
                <Text style={styles.flag}>🇪🇬</Text>
              </View>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="+20 1XX XXX XXXX"
                placeholderTextColor={colors.textMuted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoFocus
              />
            </View>
          ) : (
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.flagContainer}>
                <Ionicons name="person-outline" size={20} color={colors.primary} />
              </View>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Your full name"
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={setName}
                autoFocus
                autoCapitalize="words"
              />
            </View>
          )}

          {step === "name" && (
            <Pressable
              onPress={() => setStep("phone")}
              style={styles.backLink}
            >
              <Ionicons name="arrow-back" size={16} color={colors.primary} />
              <Text style={[styles.backLinkText, { color: colors.primary }]}>
                Change phone number
              </Text>
            </Pressable>
          )}

          <Pressable onPress={handleContinue} disabled={isLoading}>
            <LinearGradient
              colors={["#1A6FA8", "#0A1628"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.continueBtn}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.continueBtnText}>
                    {step === "phone" ? "Continue" : "Sign In"}
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </>
              )}
            </LinearGradient>
          </Pressable>

          <Text style={[styles.terms, { color: colors.textMuted }]}>
            By continuing, you agree to our{" "}
            <Text style={{ color: colors.primary }}>Terms of Service</Text> and{" "}
            <Text style={{ color: colors.primary }}>Privacy Policy</Text>
          </Text>

          {/* Benefits */}
          <View style={styles.benefits}>
            {[
              { icon: "star", text: "Earn loyalty points with every order" },
              { icon: "time", text: "Track your orders in real time" },
              { icon: "heart", text: "Save your favorite dishes" },
            ].map(({ icon, text }) => (
              <View key={text} style={styles.benefitRow}>
                <View style={[styles.benefitIcon, { backgroundColor: `${colors.primary}18` }]}>
                  <Ionicons name={icon as any} size={16} color={colors.primary} />
                </View>
                <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                  {text}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topSection: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: "center",
  },
  closeBtn: {
    position: "absolute",
    right: 20,
    top: Platform.OS === "web" ? 77 : undefined,
    padding: 8,
  },
  logoSection: {
    alignItems: "center",
    paddingTop: 20,
  },
  logo: {
    width: 90,
    height: 90,
    borderRadius: 20,
    marginBottom: 14,
  },
  appName: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    marginBottom: 6,
  },
  tagline: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
  },
  formSection: { flex: 1 },
  scrollContent: {
    padding: 24,
    paddingTop: 28,
  },
  formTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginBottom: 6,
  },
  formSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginBottom: 24,
    lineHeight: 22,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1.5,
    paddingRight: 16,
    marginBottom: 12,
    overflow: "hidden",
  },
  flagContainer: {
    width: 52,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRightWidth: 1,
    borderRightColor: "rgba(0,0,0,0.1)",
  },
  flag: { fontSize: 24 },
  input: {
    flex: 1,
    paddingLeft: 14,
    paddingVertical: 16,
    fontFamily: "Inter_400Regular",
    fontSize: 16,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  backLinkText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  continueBtn: {
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 10,
    marginBottom: 16,
    marginTop: 8,
  },
  continueBtnText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  terms: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 28,
  },
  benefits: {
    gap: 14,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  benefitIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
});
