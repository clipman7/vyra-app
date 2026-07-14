import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Avatar } from "@/components/Avatar";
import { GradientButton } from "@/components/GradientButton";
import { TextField } from "@/components/TextField";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { colors, spacing, typography } from "@/lib/theme";

export default function EditProfile() {
  const { profile, session, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [avatarUri, setAvatarUri] = useState<string | null>(profile?.avatar_url ?? null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pickAvatar() {
    setError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError("Vyra needs photo access to update your avatar.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled) return;

    const uri = result.assets[0].uri;
    setUploading(true);
    try {
      const userId = session!.user.id;
      const ext = uri.split(".").pop()?.split("?")[0] || "jpg";
      const path = `${userId}/avatar-${Date.now()}.${ext}`;

      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, arrayBuffer, {
          contentType: response.headers.get("content-type") ?? "image/jpeg",
          upsert: true,
        });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      setAvatarUri(data.publicUrl);
    } catch (e: any) {
      setError(e.message ?? "Couldn't upload that photo. Try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (!session) return;
    setSaving(true);
    setError(null);
    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        display_name: displayName.trim() || null,
        bio: bio.trim() || null,
        avatar_url: avatarUri,
      })
      .eq("id", session.user.id);
    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }
    await refreshProfile();
    router.back();
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.avatarRow}>
        <Avatar uri={avatarUri} name={displayName || profile?.username} size={88} />
        <Text
          style={[typography.bodyMedium, styles.changePhoto]}
          onPress={pickAvatar}
        >
          {uploading ? "Uploading…" : "Change photo"}
        </Text>
      </View>

      <TextField
        label="Display name"
        value={displayName}
        onChangeText={setDisplayName}
        placeholder="Your name"
      />
      <TextField
        label="Bio"
        value={bio}
        onChangeText={setBio}
        placeholder="Tell people about yourself"
        multiline
        style={styles.bioInput}
      />

      {error ? <Text style={[typography.caption, styles.error]}>{error}</Text> : null}

      <GradientButton title="Save changes" onPress={handleSave} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  avatarRow: { alignItems: "center", marginBottom: spacing.lg },
  changePhoto: { color: colors.auraVioletP, marginTop: spacing.sm },
  bioInput: { height: 90, textAlignVertical: "top", paddingTop: spacing.sm },
  error: { color: colors.danger, marginBottom: spacing.md },
});
