import { DistributiveOmit, PendingAction, Post } from "./types";

/**
 * Web stand-in for offline-store.native.ts. There's no persistent SQLite
 * store on web (see that file's header comment) — this keeps the write
 * queue in memory instead, which is enough for the common "queue, then
 * immediately flush while online" path used by the app. It just doesn't
 * survive a page reload, and there's no feed cache for true offline viewing.
 */

let pendingActions: PendingAction[] = [];

export function initOfflineStore() {}

export function cachePosts(_posts: Post[]) {}

export function getCachedPosts(_limit = 30): Post[] {
  return [];
}

function genId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function queueAction(
  action: DistributiveOmit<PendingAction, "id" | "createdAt">
): PendingAction {
  const full = { ...action, id: genId(action.type), createdAt: Date.now() } as PendingAction;
  pendingActions = [...pendingActions, full];
  return full;
}

export function getPendingActions(): PendingAction[] {
  return pendingActions;
}

export function removePendingAction(id: string) {
  pendingActions = pendingActions.filter((a) => a.id !== id);
}

export function countPendingActions(): number {
  return pendingActions.length;
}
