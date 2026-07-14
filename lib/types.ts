export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Post = {
  id: string;
  user_id: string;
  caption: string | null;
  image_url: string;
  created_at: string;
  profile: Pick<Profile, "id" | "username" | "display_name" | "avatar_url">;
  like_count: number;
  liked_by_me: boolean;
  /** true for a post that only exists locally, waiting to sync */
  pending?: boolean;
};

export type PendingAction =
  | { id: string; type: "like"; postId: string; createdAt: number }
  | { id: string; type: "unlike"; postId: string; createdAt: number }
  | {
      id: string;
      type: "create_post";
      imageUri: string;
      caption: string | null;
      createdAt: number;
    };

// Plain `Omit` doesn't distribute over a union's member-specific fields — it
// only keeps keys common to every branch. This variant does distribute, so
// each PendingAction variant keeps its own extra fields (postId, imageUri...).
export type DistributiveOmit<T, K extends keyof any> = T extends any
  ? Omit<T, K>
  : never;
