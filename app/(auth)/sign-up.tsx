import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GradientButton } from "@/components/GradientButton";
import { TextField } from "@/components/TextField";
import { VyraWordmark } from "@/components/VyraWordmark";
import { useAuth } from "@/lib/auth-context";
import { colors, radii, spacing, typography } from "@/lib/theme";

export default function SignUp() {
  const { signUp } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmNotice, setConfirmNotice] = useState(false);

  async function handleSubmit() {
    setError(null);
    if (!username || !email || !password) {
      setError("Fill in every field to continue.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    const { error: signUpError } = await signUp(email.trim(), password, username);
    setLoading(false);

    if (signUpError) {
      if (signUpError.toLowerCase().includes("check your inbox")) {
        setConfirmNotice(true);
      } else {
        setError(signUpError);
      }
      return;
    }
    router.replace("/(tabs)");
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <View style={styles.brand}>
              <VyraWordmark size={40} />
            </View>
            <Text style={[typography.body, styles.tagline]}>
              Sign up to start sharing and connecting.
            </Text>

          {confirmNotice ? (
            <View style={styles.noticeBox}>
              <Ionicons name="mail-outline" size={28} color={colors.auraVioletP} />
              <Text style={[typography.body, styles.notice]}>
                Almost there — check your email to confirm your account, then
                log in.
              </Text>
            </View>
          ) : (
            <>
              <TextField
                variant="filled"
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
                placeholder="Username"
              />
              <TextField
                variant="filled"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
              />
              <TextField
                variant="filled"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                rightElement={
                  <Pressable onPress={() => setShowPassword((s) => !s)} hitSlop={8}>
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={colors.slate}
                    />
                  </Pressable>
                }
              />

              {error ? (
                <Text style={[typography.caption, styles.error]}>{error}</Text>
              ) : null}

              <GradientButton
                title="Sign up"
                onPress={handleSubmit}
                loading={loading}
                radius={radii.md}
                colors={["#2563EB", "#1E40AF"]}
              />

              <Text style={[typography.caption, styles.terms]}>
                By signing up, you agree to Vyra&apos;s Terms and acknowledge
                you&apos;ve read our Privacy Policy.
              </Text>
            </>
          )}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Text style={[typography.body, { color: colors.slate }]}>
            Already have an account?{" "}
          </Text>
          <Link href="/(auth)/sign-in" style={styles.signInLink}>
            Log in
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  scroll: { flexGrow: 1, justifyContent: "center", padding: spacing.lg },
  brand: { alignItems: "center", marginBottom: spacing.xl },
  tagline: {
    color: colors.slateSoft,
    marginTop: spacing.sm,
    textAlign: "center",
    paddingHorizontal: spacing.lg,
  },
  error: { color: colors.danger, marginBottom: spacing.md },
  terms: {
    textAlign: "center",
    color: colors.slateSoft,
    marginTop: spacing.lg,
    lineHeight: 18,
  },
  noticeBox: { alignItems: "center", paddingVertical: spacing.lg },
  notice: {
    color: colors.slate,
    marginTop: spacing.md,
    textAlign: "center",
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  signInLink: { color: colors.auraVioletP, fontWeight: "700" },
  form: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    gap: spacing.md,
    backgroundColor: colors.paperElevated,
    padding: spacing.lg,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    shadowColor: colors.ink,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
});
