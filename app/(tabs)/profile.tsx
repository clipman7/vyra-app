import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { colors, radii, spacing, typography } from "@/lib/theme";

const GRID_GAP = 2;
const COLUMNS = 3;
const TILE_SIZE = (Dimensions.get("window").width - GRID_GAP * (COLUMNS - 1)) / COLUMNS;

export default function Profile() {
  const { profile, session, signOut, deleteAccount } = useAuth();
  const insets = useSafeAreaInsets();
  const [postImages, setPostImages] = useState<{ id: string; image_url: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const loadPosts = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    const { data } = await supabase
      .from("posts")
      .select("id, image_url")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });
    setPostImages(data ?? []);
    setLoading(false);
  }, [session]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  function confirmDelete() {
    Alert.alert(
      "Delete your account?",
      "This permanently deletes your profile, posts, and likes. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            const { error } = await deleteAccount();
            setDeleting(false);
            if (error) {
              Alert.alert("Couldn't delete account", error);
            }
            // On success, the session is cleared and the root layout
            // redirects to sign-in automatically.
          },
        },
      ]
    );
  }

  if (!profile) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <ActivityIndicator color={colors.auraVioletP} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <FlatList
        data={postImages}
        keyExtractor={(item) => item.id}
        numColumns={COLUMNS}
        columnWrapperStyle={{ gap: GRID_GAP }}
        contentContainerStyle={{ gap: GRID_GAP, paddingBottom: spacing.xxl }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.topRow}>
              <Avatar uri={profile.avatar_url} name={profile.display_name} size={72} ringed />
              <View style={styles.statBlock}>
                <Text style={typography.h1}>{postImages.length}</Text>
                <Text style={[typography.caption, { color: colors.slate }]}>Posts</Text>
              </View>
            </View>

            <Text style={[typography.h2, { marginTop: spacing.md }]}>
              {profile.display_name || profile.username}
            </Text>
            <Text style={[typography.caption, { color: colors.slate }]}>
              @{profile.username}
            </Text>
            {profile.bio ? (
              <Text style={[typography.body, { marginTop: spacing.xs }]}>{profile.bio}</Text>
            ) : null}

            <View style={styles.actions}>
              <Pressable
                style={styles.editButton}
                onPress={() => router.push("/edit-profile")}
              >
                <Text style={typography.bodyMedium}>Edit profile</Text>
              </Pressable>
              <Pressable style={styles.signOutButton} onPress={signOut}>
                <Ionicons name="log-out-outline" size={20} color={colors.danger} />
              </Pressable>
            </View>

            <Pressable onPress={confirmDelete} disabled={deleting} style={styles.deleteRow}>
              {deleting ? (
                <ActivityIndicator size="small" color={colors.danger} />
              ) : (
                <Text style={[typography.caption, styles.deleteText]}>Delete account</Text>
              )}
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <Image source={{ uri: item.image_url }} style={styles.gridImage} />
        )}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="grid-outline"
              title="No posts yet"
              message="Photos you share will show up here."
            />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  centered: { alignItems: "center", justifyContent: "center" },
  header: { padding: spacing.md },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  statBlock: { alignItems: "center" },
  actions: { flexDirection: "row", marginTop: spacing.md, gap: spacing.sm },
  deleteRow: { alignItems: "center", marginTop: spacing.md },
  deleteText: { color: colors.danger },
  editButton: {
    flex: 1,
    height: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  signOutButton: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  gridImage: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    backgroundColor: colors.border,
  },
});
