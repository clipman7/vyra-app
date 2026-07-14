import { StyleSheet, Text, View } from "react-native";
import { colors, typography } from "@/lib/theme";
import { useNetworkStatus } from "@/lib/use-network-status";

const CONFIG = {
  wifi: { color: colors.auraMint, label: "Wi-Fi" },
  cellular: { color: "#F5B942", label: "Mobile data" },
  offline: { color: colors.danger, label: "Offline" },
  unknown: { color: colors.slateSoft, label: "Connecting" },
} as const;

export function ConnectionBadge() {
  const quality = useNetworkStatus();
  const { color, label } = CONFIG[quality];

  return (
    <View style={styles.wrap} accessibilityLabel={`Connection status: ${label}`}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[typography.small, styles.label]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { color: colors.slate, textTransform: "uppercase" },
});
