import { useEffect, useRef } from "react";

/**
 * Scroll-reveal hook using IntersectionObserver. Attach the returned ref
 * to a container; every child with class `reveal` gets `is-visible` toggled
 * on when it enters the viewport. Respects `prefers-reduced-motion`.
 */
export function useReveal(options = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = root.querySelectorAll(".reveal");
    if (reduce) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px", ...options }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [options]);

  return ref;
}
