"use client";

import {
  type AnimationEvent,
  type ReactNode,
  type SyntheticEvent,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * Moves a group to its next tab on a timer. The timer is the underline's CSS
 * animation, so hovering, scrolling away or hiding the page pauses it, and a
 * reduced-motion preference turns it off. Using the group stops it for good.
 */
export function TabRotator({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const advance = (event: AnimationEvent) => {
    if (event.animationName !== "home-timer") return;
    const tabs = [
      ...(root.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []),
    ];
    const current = tabs.findIndex(
      (tab) => tab.getAttribute("aria-selected") === "true",
    );
    tabs[(current + 1) % tabs.length]?.click();
  };

  const stopWhenUsed = (event: SyntheticEvent) => {
    if ((event.target as Element).closest(".rehype-code-group"))
      setPlaying(false);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only listens for use of the controls inside.
    <div
      ref={root}
      className="tab-rotator"
      data-playing={playing || undefined}
      data-away={!visible || undefined}
      onAnimationIteration={advance}
      onFocus={stopWhenUsed}
      onPointerDown={stopWhenUsed}
    >
      {children}
      <button
        type="button"
        className="rotator-toggle"
        aria-label={
          playing ? "Pause automatic tabs" : "Switch tabs automatically"
        }
        onClick={() => setPlaying(!playing)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={playing ? "M8 5v14M16 5v14" : "M8 5.5v13l10.5-6.5z"} />
        </svg>
      </button>
    </div>
  );
}
