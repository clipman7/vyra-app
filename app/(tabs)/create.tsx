import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GradientButton } from "@/components/GradientButton";
import { TextField } from "@/components/TextField";
import { useAuth } from "@/lib/auth-context";
import { useOfflineSync } from "@/lib/offline-sync";
import { queueAction } from "@/lib/offline-store";
import { useNetworkStatus } from "@/lib/use-network-status";
import { colors, radii, spacing, typography } from "@/lib/theme";

export default function CreatePost() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const networkQuality = useNetworkStatus();
  const { refreshCount, sync } = useOfflineSync(session?.user.id);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function pickImage() {
    setError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError("Vyra needs photo access to pick an image.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  }

  function handlePost() {
    if (!imageUri) {
      setError("Choose a photo to post.");
      return;
    }
    setError(null);

    // Queue locally and leave immediately — the offline sync engine uploads
    // and publishes it in the background, whether we're online right now or
    // not. The post shows up in the feed right away, marked "Posting…".
    queueAction({
      type: "create_post",
      imageUri,
      caption: caption.trim() || null,
    });
    refreshCount();
    sync();

    setImageUri(null);
    setCaption("");
    router.replace("/(tabs)");
  }

  return (
    <ScrollView
      style={[styles.screen, { paddingTop: insets.top }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={typography.h1}>New post</Text>

      <Pressable style={styles.picker} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        ) : (
          <View style={styles.pickerEmpty}>
            <Ionicons name="image-outline" size={36} color={colors.slateSoft} />
            <Text
              style={[typography.body, { color: colors.slateSoft, marginTop: spacing.sm }]}
            >
              Tap to choose a photo
            </Text>
          </View>
        )}
      </Pressable>

      <TextField
        label="Caption"
        placeholder="Say something about this..."
        value={caption}
        onChangeText={setCaption}
        multiline
        style={styles.captionInput}
      />

      {error ? <Text style={[typography.caption, styles.error]}>{error}</Text> : null}

      {networkQuality === "offline" ? (
        <View style={styles.offlineNotice}>
          <Ionicons name="cloud-offline-outline" size={16} color={colors.slate} />
          <Text style={[typography.caption, styles.offlineNoticeText]}>
            You&apos;re offline — this will post automatically once you&apos;re
            back online.
          </Text>
        </View>
      ) : null}

      <GradientButton title="Share to Vyra" onPress={handlePost} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  picker: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
    aspectRatio: 1,
    borderRadius: radii.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
  },
  pickerEmpty: { flex: 1, alignItems: "center", justifyContent: "center" },
  preview: { width: "100%", height: "100%" },
  captionInput: { height: 90, textAlignVertical: "top", paddingTop: spacing.sm },
  error: { color: colors.danger, marginBottom: spacing.md },
  offlineNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  offlineNoticeText: { color: colors.slate, flex: 1 },
});

