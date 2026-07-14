import { LinearGradient } from "expo-linear-gradient";
import { Image, StyleSheet, Text, View } from "react-native";
import { colors, gradients } from "@/lib/theme";

type Props = {
  uri?: string | null;
  name?: string | null;
  size?: number;
  ringed?: boolean; // signature aura ring, e.g. for the signed-in user
};

export function Avatar({ uri, name, size = 44, ringed = false }: Props) {
  const initial = (name ?? "?").trim().charAt(0).toUpperCase();
  const inner = size - (ringed ? 6 : 0);

  const content = uri ? (
    <Image
      source={{ uri }}
      style={{ width: inner, height: inner, borderRadius: inner / 2 }}
    />
  ) : (
    <View
      style={[
        styles.placeholder,
        { width: inner, height: inner, borderRadius: inner / 2 },
      ]}
    >
      <Text style={{ color: "#fff", fontWeight: "700", fontSize: inner * 0.4 }}>
        {initial}
      </Text>
    </View>
  );

  if (!ringed) return content;

  return (
    <LinearGradient
      colors={gradients.aura}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.ring,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <View style={styles.ringInner}>{content}</View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.auraVioletP,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: { alignItems: "center", justifyContent: "center", padding: 3 },
  ringInner: {
    backgroundColor: colors.paper,
    borderRadius: 999,
    padding: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
