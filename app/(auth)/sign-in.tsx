import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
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
import { supabase } from "@/lib/supabase";
import { colors, radii, spacing, typography } from "@/lib/theme";

export default function SignIn() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Inline "forgot password" flow, swapped in for the main form.
  const [mode, setMode] = useState<"signin" | "forgot">("signin");
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);
    if (!email || !password) {
      setError("Enter your email or username and password.");
      return;
    }

    setLoading(true);
    let loginEmail = email.trim();

    // If user entered a username (no '@'), try to resolve it to an email via RPC.
    if (!loginEmail.includes("@")) {
      const username = loginEmail.toLowerCase();
      try {
        const { data, error } = await supabase.rpc("get_email_for_username", { p_username: username });
        if (error || !data) {
          setError("No account found with that username.");
          setLoading(false);
          return;
        }
        // RPC returns the email as text
        loginEmail = data as unknown as string;
      } catch (e) {
        setError("Unable to resolve username. Please use email to sign in.");
        setLoading(false);
        return;
      }
    }

    const { error: signInError } = await signIn(loginEmail, password);
    setLoading(false);
    if (signInError) setError(signInError);
  }

  async function handleSendReset() {
    if (!resetEmail) {
      setResetError("Enter your email address.");
      return;
    }
    setResetError(null);
    setResetLoading(true);
    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
      resetEmail.trim()
    );
    setResetLoading(false);
    if (resetErr) {
      setResetError(resetErr.message);
      return;
    }
    setResetSent(true);
  }

  function backToSignIn() {
    setMode("signin");
    setResetSent(false);
    setResetError(null);
  }

  if (mode === "forgot") {
    return (
      <SafeAreaView style={styles.screen}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.forgotWrap}>
            <Ionicons name="lock-closed-outline" size={36} color={colors.auraVioletP} />
            <Text style={[typography.h1, styles.forgotTitle]}>Trouble logging in?</Text>

            {resetSent ? (
              <Text style={[typography.body, styles.resetSentText]}>
                Check {resetEmail} for a link to get back into your account.
              </Text>
            ) : (
              <>
                <Text style={[typography.body, styles.forgotSubtitle]}>
                  Enter your email and we&apos;ll send you a link to reset your
                  password.
                </Text>
                <TextField
                  variant="filled"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={resetEmail}
                  onChangeText={setResetEmail}
                  placeholder="Email"
                  containerStyle={{ width: "100%" }}
                />
                {resetError ? (
                  <Text style={[typography.caption, styles.error]}>{resetError}</Text>
                ) : null}
                <GradientButton
                  title="Send login link"
                  onPress={handleSendReset}
                  loading={resetLoading}
                  radius={radii.md}
                  style={{ width: "100%" }}
                />
              </>
            )}

            <Pressable onPress={backToSignIn} style={{ marginTop: spacing.xl }}>
              <Text style={[typography.bodyMedium, styles.backLink]}>Back to log in</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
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
            <TextField
              variant="filled"
              autoCapitalize="none"
              keyboardType="default"
              autoComplete="email"
              value={email}
              onChangeText={setEmail}
              placeholder="Email or username"
            />
            <TextField
              variant="filled"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="password"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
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

            {error ? <Text style={[typography.caption, styles.error]}>{error}</Text> : null}

            <GradientButton
              title="Log in"
              onPress={handleSubmit}
              loading={loading}
              radius={radii.md}
              colors={["#2563EB", "#1E40AF"]}
            />

            <Pressable onPress={() => setMode("forgot")} style={styles.forgotButton}>
              <Text style={[typography.bodyMedium, styles.forgotLink]}>
                Forgot password?
              </Text>
            </Pressable>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={[typography.small, styles.dividerText]}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            <Text style={[typography.caption, styles.tagline]}>
              Connect. Create. Inspire.
            </Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Text style={[typography.body, { color: colors.slate }]}>
            Don&apos;t have an account?{" "}
          </Text>
          <Link href="/(auth)/sign-up" style={styles.signUpLink}>
            Sign up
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
  error: { color: colors.danger, marginBottom: spacing.md },
  forgotButton: { alignSelf: "center", marginTop: spacing.md },
  forgotLink: { color: colors.slate },
  divider: { flexDirection: "row", alignItems: "center", marginTop: spacing.xl },
  dividerLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  dividerText: { marginHorizontal: spacing.md, color: colors.slateSoft },
  tagline: { textAlign: "center", marginTop: spacing.xl, color: colors.slateSoft },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  signUpLink: { color: colors.auraVioletP, fontWeight: "700" },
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
    // iOS shadow
    shadowColor: colors.ink,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    // Android elevation
    elevation: 4,
  },

  forgotWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },
  forgotTitle: { marginTop: spacing.md, textAlign: "center" },
  forgotSubtitle: {
    marginTop: spacing.sm,
    textAlign: "center",
    color: colors.slate,
    marginBottom: spacing.lg,
  },
  resetSentText: { textAlign: "center", color: colors.slate, marginTop: spacing.sm },
  backLink: { color: colors.auraVioletP },
});
