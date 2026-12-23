"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

const fences = [
  { label: "build", command: "pnpm build" },
  { label: "test", command: "pnpm test" },
  { label: "deploy", command: "pnpm run deploy" },
];

/** Markdown on one side, its real group on the other. Each selects the other. */
export function LinkedSource({ children }: { children: ReactNode }) {
  const demo = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const element = demo.current;
    if (!element) return;
    const follow = (event: Event) =>
      setSelected((event as CustomEvent<{ index: number }>).detail.index);
    element.addEventListener("rehype-code-group:change", follow);
    return () =>
      element.removeEventListener("rehype-code-group:change", follow);
  }, []);

  const select = (index: number) =>
    demo.current?.querySelectorAll<HTMLElement>('[role="tab"]')[index]?.click();

  return (
    <div className="linked-source" data-home-reveal>
      <div
        className="source"
        style={{ "--selected": selected } as CSSProperties}
      >
        <code className="source-marker">::: code-group</code>
        <div className="source-fences">
          <span aria-hidden="true" className="source-light" />
          {fences.map(({ label, command }, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={index === selected}
              onClick={() => select(index)}
            >
              <code>{`\`\`\`sh [${label}]\n${command}\n\`\`\``}</code>
            </button>
          ))}
        </div>
        <code className="source-marker">:::</code>
      </div>
      <div ref={demo} className="linked-result">
        {children}
      </div>
    </div>
  );
}
