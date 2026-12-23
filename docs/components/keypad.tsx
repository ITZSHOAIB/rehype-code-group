"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

const keys = [
  { key: "ArrowLeft", cap: "←", label: "Previous tab" },
  { key: "ArrowRight", cap: "→", label: "Next tab" },
  { key: "Home", cap: "Home", label: "Home: first tab" },
  { key: "End", cap: "End", label: "End: last tab" },
] as const;

type Key = (typeof keys)[number]["key"];

/**
 * Four keycaps wired to the group passed as `children`. Clicking a cap moves
 * the tabs; pressing the real key in the group pushes the cap down.
 */
export function Keypad({ children }: { children: ReactNode }) {
  const demo = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState<string | null>(null);

  useEffect(() => {
    const element = demo.current;
    if (!element) return;
    const down = (event: KeyboardEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[role="tab"]')
      )
        setPressed(event.key);
    };
    const up = () => setPressed(null);
    element.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", up);
    return () => {
      element.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", up);
    };
  }, []);

  const move = (key: Key) => {
    const tabs = [
      ...(demo.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []),
    ];
    const current = tabs.findIndex(
      (tab) => tab.getAttribute("aria-selected") === "true",
    );
    const last = tabs.length - 1;
    const next = {
      ArrowLeft: current <= 0 ? last : current - 1,
      ArrowRight: current >= last ? 0 : current + 1,
      Home: 0,
      End: last,
    }[key];
    const tab = tabs[next];
    if (!tab) return;
    tab.click();
    // A click doesn't move focus, so bring a tab cut off on a phone into view.
    const list = tab.parentElement;
    list?.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
    });
  };

  return (
    <div className="keyboard-layout">
      <fieldset className="keypad">
        <legend className="sr-only">Move between the tabs</legend>
        {keys.map(({ key, cap, label }) => (
          <button
            key={key}
            type="button"
            aria-label={label}
            className="keycap"
            data-pressed={pressed === key || undefined}
            onClick={() => move(key)}
          >
            <span>{cap}</span>
          </button>
        ))}
      </fieldset>
      <div ref={demo} className="keyboard-demo">
        {children}
      </div>
    </div>
  );
}
