import type { CSSProperties } from "react";

/**
 * Text whose letters roll into place whenever it appears. Hidden from
 * assistive technology, so callers provide the same text in a readable form.
 */
export function Roll({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={className ? `roll ${className}` : "roll"}
    >
      {[...text].map((letter, index) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: letters never reorder.
          key={index}
          style={{ "--i": index } as CSSProperties}
        >
          {letter}
        </span>
      ))}
    </span>
  );
}
