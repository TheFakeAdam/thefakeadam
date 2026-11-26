import { useEffect, useRef } from "react";

/** Pauses an element's CSS animations while it is off screen (`[data-paused]` in styles.css). */
export function usePauseOffscreen<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) =>
      entry.isIntersecting ? el.removeAttribute("data-paused") : el.setAttribute("data-paused", ""),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
