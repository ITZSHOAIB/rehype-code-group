"use client";

import { type ReactNode, useRef, useState } from "react";
import { Roll } from "./roll";

// The five shortcodes the plugin resolves without an extra import.
const shortcodes = [
  { name: "rocket", emoji: "🚀" },
  { name: "package", emoji: "📦" },
  { name: "sparkles", emoji: "✨" },
  { name: "robot", emoji: "🤖" },
  { name: "yarn", emoji: "🧶" },
] as const;

/** Swaps the shortcode in a fence and shows the label the plugin writes. */
export function LabelPicker({ children }: { children: ReactNode }) {
  const demo = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const { name } = shortcodes[selected];

  const choose = (index: number) => {
    setSelected(index);
    const tab = demo.current?.querySelector<HTMLElement>('[role="tab"]');
    if (!tab) return;
    tab.textContent = `${shortcodes[index].emoji} deploy.sh`;
    tab.click();
  };

  return (
    <div className="label-picker" data-home-reveal>
      <fieldset className="label-options">
        <legend>Choose a shortcode</legend>
        {shortcodes.map((shortcode, index) => (
          <label key={shortcode.name}>
            <input
              type="radio"
              name="label-shortcode"
              className="sr-only"
              checked={index === selected}
              onChange={() => choose(index)}
            />
            <span aria-hidden="true">{shortcode.emoji}</span>
            <span className="sr-only">{shortcode.name}</span>
          </label>
        ))}
      </fieldset>
      <p className="label-fence">
        <code>
          {"```sh ["}
          <b>
            <span className="sr-only">:{name}:</span>
            <Roll key={name} text={`:${name}:`} />
          </b>
          {" deploy.sh]"}
        </code>
      </p>
      <div ref={demo} className="label-result">
        {children}
      </div>
    </div>
  );
}
