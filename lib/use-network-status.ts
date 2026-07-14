import NetInfo from "@react-native-community/netinfo";
import { useEffect, useState } from "react";

export type ConnectionQuality = "wifi" | "cellular" | "offline" | "unknown";

/**
 * Reports coarse connection quality so the UI can show a live status
 * indicator (see <ConnectionBadge />).
 *
 * NOTE: this is presence-detection only. Full offline support (queuing
 * writes, syncing on reconnect) is a natural next milestone once the
 * online-first app is solid — see README "Where to go from here".
 */
export function useNetworkStatus() {
  const [quality, setQuality] = useState<ConnectionQuality>("unknown");

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected === false) {
        setQuality("offline");
      } else if (state.type === "wifi") {
        setQuality("wifi");
      } else if (state.type === "cellular") {
        setQuality("cellular");
      } else if (state.isConnected) {
        setQuality("wifi");
      } else {
        setQuality("unknown");
      }
    });
    return () => unsubscribe();
  }, []);

  return quality;
}
