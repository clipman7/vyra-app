import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Avatar } from "@/components/Avatar";
import { colors, spacing, radii, typography } from "@/lib/theme";
import { Post } from "@/lib/types";

type Props = { post: Post; onToggleLike: (post: Post) => void };

export function PostCard({ post, onToggleLike }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Avatar
          uri={post.profile?.avatar_url}
          name={post.profile?.display_name ?? post.profile?.username}
          size={40}
        />
        <View style={styles.headerText}>
          <Text style={typography.bodyBold} numberOfLines={1}>
            {post.profile?.display_name ?? post.profile?.username}
          </Text>
          <Text style={[typography.caption, styles.time]}>
            {new Date(post.created_at).toLocaleString()}
          </Text>
        </View>
      </View>

      <Image source={{ uri: post.image_url }} style={styles.image} />

      {post.caption ? (
        <Text style={[typography.body, styles.caption]} numberOfLines={3}>
          {post.caption}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable onPress={() => onToggleLike(post)} style={styles.actionButton}>
          <Ionicons
            name={post.liked_by_me ? "heart" : "heart-outline"}
            size={20}
            color={post.liked_by_me ? colors.danger : colors.ink}
          />
          <Text style={[typography.caption, styles.actionText]}>{post.like_count}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.paperElevated,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: "hidden",
  },
  header: { flexDirection: "row", alignItems: "center", padding: spacing.sm },
  headerText: { marginLeft: spacing.sm, flex: 1 },
  time: { color: colors.slate },
  image: { width: "100%", height: 300, backgroundColor: colors.border },
  caption: { padding: spacing.sm, color: colors.ink, lineHeight: 20 },
  actions: { flexDirection: "row", padding: spacing.sm, alignItems: "center" },
  actionButton: { flexDirection: "row", alignItems: "center" },
  actionText: { marginLeft: spacing.xs, color: colors.ink },
});
