import * as SQLite from "expo-sqlite";
import { DistributiveOmit, PendingAction, Post } from "./types";

/**
 * Offline cache + write queue, backed by SQLite.
 * (See offline-store.web.ts for the web platform, which no-ops instead —
 * expo-sqlite's web target needs extra WASM/metro config we haven't set up,
 * and the mobile app is the primary target for this project.)
 */

let database: SQLite.SQLiteDatabase | null = null;

function getDb(): SQLite.SQLiteDatabase {
  if (!database) database = SQLite.openDatabaseSync("vyra.db");
  return database;
}

export function initOfflineStore() {
  getDb().execSync(`
    CREATE TABLE IF NOT EXISTS cached_posts (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS pending_actions (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);
}

// Ensure the schema exists as soon as this module is first imported, so no
// screen has to remember to call this itself.
initOfflineStore();

function genId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// ---------------------------------------------------------------------------
// Feed cache — lets the feed still render something when there's no
// connection at all.
// ---------------------------------------------------------------------------

export function cachePosts(posts: Post[]) {
  if (posts.length === 0) return;
  const db = getDb();
  db.withTransactionSync(() => {
    for (const post of posts) {
      db.runSync(
        "INSERT OR REPLACE INTO cached_posts (id, payload, created_at) VALUES (?, ?, ?)",
        [post.id, JSON.stringify(post), post.created_at]
      );
    }
  });
}

export function getCachedPosts(limit = 30): Post[] {
  const rows = getDb().getAllSync<{ payload: string }>(
    "SELECT payload FROM cached_posts ORDER BY created_at DESC LIMIT ?",
    [limit]
  );
  return rows.map((row) => JSON.parse(row.payload) as Post);
}

// ---------------------------------------------------------------------------
// Write queue — likes/unlikes/new posts made while offline (or that fail to
// sync immediately) live here until they're successfully flushed.
// ---------------------------------------------------------------------------

export function queueAction(
  action: DistributiveOmit<PendingAction, "id" | "createdAt">
): PendingAction {
  const full = { ...action, id: genId(action.type), createdAt: Date.now() } as PendingAction;
  getDb().runSync(
    "INSERT INTO pending_actions (id, type, payload, created_at) VALUES (?, ?, ?, ?)",
    [full.id, full.type, JSON.stringify(full), full.createdAt]
  );
  return full;
}

export function getPendingActions(): PendingAction[] {
  const rows = getDb().getAllSync<{ payload: string }>(
    "SELECT payload FROM pending_actions ORDER BY created_at ASC"
  );
  return rows.map((row) => JSON.parse(row.payload) as PendingAction);
}

export function removePendingAction(id: string) {
  getDb().runSync("DELETE FROM pending_actions WHERE id = ?", [id]);
}

export function countPendingActions(): number {
  const row = getDb().getFirstSync<{ count: number }>(
    "SELECT COUNT(*) as count FROM pending_actions"
  );
  return row?.count ?? 0;
}
