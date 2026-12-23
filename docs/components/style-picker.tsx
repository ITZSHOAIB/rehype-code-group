"use client";

import { type CSSProperties, type ReactNode, useState } from "react";

const properties = [
  "--rcg-accent",
  "--rcg-border-color",
  "--rcg-focus-color",
  "--rcg-tab-background",
  "--rcg-tab-background-active",
  "--rcg-tab-color",
] as const;

const themes = [
  {
    name: "Ember",
    values: [
      "#ea580c",
      "#f3b48b",
      "#ea580c",
      "transparent",
      "#ffedd5",
      "#7c2d12",
    ],
  },
  {
    name: "Forest",
    values: ["#166534", "#166534", "#166534", "#dcfce7", "#86efac", "#14532d"],
  },
  {
    name: "Cobalt",
    values: [
      "#1d4ed8",
      "#bfdbfe",
      "#1d4ed8",
      "transparent",
      "transparent",
      "#1e3a8a",
    ],
  },
  {
    name: "Mono",
    values: ["#18181b", "#18181b", "#18181b", "#e4e4e7", "#ffffff", "#18181b"],
  },
] as const;

const toStyle = (values: readonly string[]) =>
  Object.fromEntries(
    properties.map((property, index) => [property, values[index]]),
  ) as CSSProperties;

/** Previews real values of the six documented custom properties. */
export function StylePicker({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState(0);
  const theme = themes[selected];
  return (
    <div className="style-picker">
      <fieldset className="style-options">
        <legend className="sr-only">Color theme</legend>
        {themes.map(({ name, values }, index) => (
          <label key={name} className="style-option" style={toStyle(values)}>
            <input
              type="radio"
              name="style-theme"
              className="sr-only"
              checked={index === selected}
              onChange={() => setSelected(index)}
            />
            <span aria-hidden="true" className="style-swatch">
              <span />
              <span />
              <span />
            </span>
            {name}
          </label>
        ))}
      </fieldset>
      <div className="style-preview" style={toStyle(theme.values)}>
        {children}
      </div>
      <pre className="style-code">
        <code>
          {".rehype-code-group {\n"}
          {properties.map((property, index) => (
            <span key={property}>
              {`  ${property}: `}
              <b>{theme.values[index]}</b>
              {";\n"}
            </span>
          ))}
          {"}"}
        </code>
      </pre>
    </div>
  );
}
