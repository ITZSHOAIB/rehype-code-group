"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** Shows a choice travelling from the group you used to the one that follows. */
export function SyncPair({
  first,
  second,
}: {
  first: ReactNode;
  second: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [signal, setSignal] = useState({ count: 0, from: "first" });

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const send = (event: Event) => {
      const side = (event.target as Element).closest("[data-side]");
      const from = side?.getAttribute("data-side") ?? "first";
      setSignal(({ count }) => ({ count: count + 1, from }));
    };
    element.addEventListener("rehype-code-group:change", send);
    return () => element.removeEventListener("rehype-code-group:change", send);
  }, []);

  return (
    <div
      ref={root}
      className="sync-pair"
      data-from={signal.from}
      data-home-reveal
    >
      <div data-side="first">{first}</div>
      <span aria-hidden="true" className="sync-wire">
        {signal.count > 0 && <span key={signal.count} />}
      </span>
      <div data-side="second">{second}</div>
    </div>
  );
}
