import { useCallback, useEffect, useRef, useState } from "react";
import {
  getPendingActions,
  removePendingAction,
  countPendingActions,
} from "./offline-store";
import { supabase } from "./supabase";
import { useNetworkStatus } from "./use-network-status";
import { PendingAction } from "./types";

function isLikelyNetworkError(err: unknown): boolean {
  const message =
    err instanceof Error
      ? err.message
      : typeof err === "object" && err && "message" in err
        ? String((err as { message: unknown }).message)
        : String(err ?? "");
  return /network|fetch|timeout|offline/i.test(message);
}

async function runAction(action: PendingAction, userId: string): Promise<"done" | "retry"> {
  try {
    if (action.type === "like") {
      const { error } = await supabase
        .from("likes")
        .insert({ post_id: action.postId, user_id: userId });
      if (error && isLikelyNetworkError(error)) return "retry";
      return "done"; // already-liked or other error: treat as resolved, don't loop forever
    }

    if (action.type === "unlike") {
      const { error } = await supabase
        .from("likes")
        .delete()
        .eq("post_id", action.postId)
        .eq("user_id", userId);
      if (error && isLikelyNetworkError(error)) return "retry";
      return "done";
    }

    // create_post: upload the locally-picked image, then insert the row.
    const ext = action.imageUri.split(".").pop()?.split("?")[0] || "jpg";
    const path = `${userId}/${action.createdAt}.${ext}`;

    const response = await fetch(action.imageUri);
    const arrayBuffer = await response.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from("post-images")
      .upload(path, arrayBuffer, {
        contentType: response.headers.get("content-type") ?? "image/jpeg",
      });
    if (uploadError) {
      if (isLikelyNetworkError(uploadError)) return "retry";
      return "done"; // unrecoverable upload error: drop rather than retry forever
    }

    const { data } = supabase.storage.from("post-images").getPublicUrl(path);
    const { error: insertError } = await supabase.from("posts").insert({
      user_id: userId,
      image_url: data.publicUrl,
      caption: action.caption,
    });
    if (insertError && isLikelyNetworkError(insertError)) return "retry";
    return "done";
  } catch (err) {
    return isLikelyNetworkError(err) ? "retry" : "done";
  }
}

let flushing = false;

/**
 * Processes the pending-action queue in order against Supabase. Stops at the
 * first action that looks like a network failure (leaving it + everything
 * after it queued for next time); drops actions that fail for other reasons
 * so a single bad action can't jam the queue forever.
 */
export async function flushPendingActions(userId: string): Promise<void> {
  if (flushing) return;
  flushing = true;
  try {
    const queue = getPendingActions();
    for (const action of queue) {
      const result = await runAction(action, userId);
      if (result === "retry") break;
      removePendingAction(action.id);
    }
  } finally {
    flushing = false;
  }
}

/**
 * Mount once per screen that cares about sync state. Automatically flushes
 * whenever the connection is (re)established, and exposes the current
 * pending-action count for a "N syncing" indicator.
 */
export function useOfflineSync(userId: string | undefined) {
  const quality = useNetworkStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const syncedOnceRef = useRef(false);

  const refreshCount = useCallback(() => {
    setPendingCount(countPendingActions());
  }, []);

  const sync = useCallback(async () => {
    if (!userId) return;
    await flushPendingActions(userId);
    refreshCount();
  }, [userId, refreshCount]);

  useEffect(() => {
    refreshCount();
  }, [refreshCount]);

  useEffect(() => {
    const isOnline = quality === "wifi" || quality === "cellular";
    if (isOnline) {
      sync();
      syncedOnceRef.current = true;
    }
  }, [quality, sync]);

  return { pendingCount, refreshCount, sync };
}
