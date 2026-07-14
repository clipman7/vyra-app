import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { VyraWordmark } from "@/components/VyraWordmark";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { isSupabaseConfigured } from "@/lib/supabase";
import { colors, spacing, typography } from "@/lib/theme";

function ConfigNeeded() {
  return (
    <View style={styles.configScreen}>
      <VyraWordmark size={32} />
      <Text style={[typography.h2, styles.configTitle]}>Supabase isn&apos;t set up yet</Text>
      <Text style={[typography.body, styles.configBody]}>
        Copy .env.example to .env, add your Supabase project URL and anon
        key, then restart the dev server (npx expo start).
      </Text>
    </View>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const { initializing } = useAuth();

  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.paper,
        }}
      >
        <ActivityIndicator color={colors.auraVioletP} size="large" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  if (!isSupabaseConfigured) {
    return (
      <SafeAreaProvider>
        <ConfigNeeded />
      </SafeAreaProvider>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <Gate>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen
                name="edit-profile"
                options={{
                  presentation: "modal",
                  headerShown: true,
                  title: "Edit profile",
                  headerStyle: { backgroundColor: colors.paper },
                }}
              />
            </Stack>
          </Gate>
          <StatusBar style="auto" />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  configScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
    padding: spacing.xl,
  },
  configTitle: { color: "#F4F2FA", marginTop: spacing.lg, textAlign: "center" },
  configBody: {
    color: colors.slateSoft,
    marginTop: spacing.sm,
    textAlign: "center",
    lineHeight: 20,
  },
});
