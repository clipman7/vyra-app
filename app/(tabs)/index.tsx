import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ConnectionBadge } from "@/components/ConnectionBadge";
import { EmptyState } from "@/components/EmptyState";
import { PostCard } from "@/components/PostCard";
import { VyraWordmark } from "@/components/VyraWordmark";
import { useAuth } from "@/lib/auth-context";
import { useOfflineSync } from "@/lib/offline-sync";
import { cachePosts, getCachedPosts, getPendingActions, queueAction } from "@/lib/offline-store";
import { supabase } from "@/lib/supabase";
import { useNetworkStatus } from "@/lib/use-network-status";
import { colors, radii, spacing, typography } from "@/lib/theme";
import { Post } from "@/lib/types";

const PAGE_SIZE = 10;

export default function Feed() {
  const { session, profile } = useAuth();
  const insets = useSafeAreaInsets();
  const userId = session!.user.id;
  const networkQuality = useNetworkStatus();
  const { pendingCount, refreshCount, sync } = useOfflineSync(userId);

  const [posts, setPosts] = useState<Post[]>([]);
  const [pendingPosts, setPendingPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [usingCache, setUsingCache] = useState(false);

  const fetchPage = useCallback(
    async (page: number): Promise<Post[]> => {
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, error } = await supabase
        .from("posts")
        .select(
          `id, user_id, caption, image_url, created_at,
           profile:profiles (id, username, display_name, avatar_url),
           likes (user_id)`
        )
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      return (data ?? []).map((row: any) => ({
        id: row.id,
        user_id: row.user_id,
        caption: row.caption,
        image_url: row.image_url,
        created_at: row.created_at,
        profile: row.profile,
        like_count: row.likes?.length ?? 0,
        liked_by_me: (row.likes ?? []).some((l: any) => l.user_id === userId),
      }));
    },
    [userId]
  );

  const refreshPendingPosts = useCallback(() => {
    if (!profile) return;
    const queued = getPendingActions().filter((a) => a.type === "create_post");
    setPendingPosts(
      queued.map((action) => ({
        id: action.id,
        user_id: userId,
        caption: action.caption,
        image_url: action.imageUri,
        created_at: new Date(action.createdAt).toISOString(),
        profile: {
          id: userId,
          username: profile.username,
          display_name: profile.display_name,
          avatar_url: profile.avatar_url,
        },
        like_count: 0,
        liked_by_me: false,
        pending: true,
      }))
    );
  }, [profile, userId]);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    try {
      const page0 = await fetchPage(0);
      setPosts(page0);
      setHasMore(page0.length === PAGE_SIZE);
      setUsingCache(false);
      cachePosts(page0);
    } catch {
      const cached = getCachedPosts();
      setPosts(cached);
      setHasMore(false);
      setUsingCache(cached.length > 0);
    } finally {
      setLoading(false);
    }
  }, [fetchPage]);

  useEffect(() => {
    loadInitial();
    refreshPendingPosts();
  }, [loadInitial, refreshPendingPosts]);

  // Re-check queued posts whenever this tab regains focus (e.g. coming back
  // from the Create tab after queuing a new post).
  useFocusEffect(
    useCallback(() => {
      refreshPendingPosts();
    }, [refreshPendingPosts])
  );

  // When the pending count drops, something just synced — quietly pull the
  // real feed so the newly-synced post/like settles into place.
  const prevPendingCount = useRef(pendingCount);
  useEffect(() => {
    refreshPendingPosts();
    if (pendingCount < prevPendingCount.current) {
      fetchPage(0)
        .then((page0) => {
          setPosts(page0);
          cachePosts(page0);
        })
        .catch(() => {});
    }
    prevPendingCount.current = pendingCount;
  }, [pendingCount, fetchPage, refreshPendingPosts]);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const page0 = await fetchPage(0);
      setPosts(page0);
      setHasMore(page0.length === PAGE_SIZE);
      setUsingCache(false);
      cachePosts(page0);
    } catch {
      // offline or request failed — keep showing whatever's already on screen
    } finally {
      setRefreshing(false);
    }
    await sync();
  }

  async function handleLoadMore() {
    if (loadingMore || !hasMore || loading || usingCache) return;
    setLoadingMore(true);
    try {
      const nextPage = Math.floor(posts.length / PAGE_SIZE);
      const more = await fetchPage(nextPage);
      setPosts((prev) => [...prev, ...more]);
      setHasMore(more.length === PAGE_SIZE);
    } finally {
      setLoadingMore(false);
    }
  }

  function handleToggleLike(post: Post) {
    if (post.pending) return;
    const wasLiked = post.liked_by_me;

    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? {
              ...p,
              liked_by_me: !wasLiked,
              like_count: p.like_count + (wasLiked ? -1 : 1),
            }
          : p
      )
    );

    queueAction({ type: wasLiked ? "unlike" : "like", postId: post.id });
    refreshCount();
    sync();
  }

  const combined = useMemo(() => [...pendingPosts, ...posts], [pendingPosts, posts]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <VyraWordmark size={26} />
        <View style={styles.headerRight}>
          {pendingCount > 0 ? (
            <View style={styles.syncBadge}>
              <Ionicons name="sync-outline" size={12} color={colors.auraVioletP} />
              <Text style={[typography.small, styles.syncBadgeText]}>
                {pendingCount} syncing
              </Text>
            </View>
          ) : null}
          <ConnectionBadge />
        </View>
      </View>

      {usingCache && networkQuality === "offline" ? (
        <View style={styles.cacheBanner}>
          <Ionicons name="cloud-offline-outline" size={14} color={colors.slate} />
          <Text style={[typography.caption, styles.cacheBannerText]}>
            Showing saved posts — connect to refresh
          </Text>
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator style={{ marginTop: spacing.xxl }} color={colors.auraVioletP} />
      ) : (
        <FlatList
          data={combined}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PostCard post={item} onToggleLike={handleToggleLike} />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.auraVioletP}
            />
          }
          onEndReachedThreshold={0.4}
          onEndReached={handleLoadMore}
          ListEmptyComponent={
            <EmptyState
              icon="images-outline"
              title="Your feed is quiet"
              message="Follow the Post tab to share the first photo here."
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator style={{ marginVertical: spacing.md }} color={colors.auraVioletP} />
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerRight: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  syncBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#EEE9FE",
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  syncBadgeText: { color: colors.auraVioletP },
  cacheBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacing.xs,
    backgroundColor: colors.border,
  },
  cacheBannerText: { color: colors.slate },
  list: { padding: spacing.md, paddingTop: spacing.xs },
});
