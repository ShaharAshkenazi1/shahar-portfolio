import { useCallback, useSyncExternalStore } from "react";

const DESKTOP_POINTER = "(any-hover: hover) and (any-pointer: fine)";

export function isDesktopPointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia(DESKTOP_POINTER).matches;
}

/**
 * Live value of a CSS media query. Returns false on the server and during
 * hydration, then the real value — same behavior as the old useState+useEffect
 * version, without the extra render the React lint rules flag.
 */
export function useMediaQuery(query: string): boolean {
  // Stable per query, so re-renders don't drop and re-add the listener.
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}

export function useDesktopPointer(): boolean {
  return useMediaQuery(DESKTOP_POINTER);
}
