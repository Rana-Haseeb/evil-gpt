import { useCallback, useEffect, useRef, type RefObject } from "react";

const SCROLL_THRESHOLD = 80; // px from bottom to consider "at bottom"

export function useScrollToBottom(): [
  RefObject<HTMLDivElement | null>,
  RefObject<HTMLDivElement | null>,
] {
  const containerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);

  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    isAtBottomRef.current =
      scrollHeight - scrollTop - clientHeight <= SCROLL_THRESHOLD;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const end = endRef.current;

    if (container && end) {
      container.addEventListener("scroll", handleScroll, { passive: true });

      const observer = new MutationObserver(() => {
        if (isAtBottomRef.current) {
          end.scrollIntoView({ behavior: "instant", block: "end" });
        }
      });

      observer.observe(container, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true,
      });

      return () => {
        observer.disconnect();
        container.removeEventListener("scroll", handleScroll);
      };
    }
  }, [handleScroll]);

  return [containerRef, endRef];
}
