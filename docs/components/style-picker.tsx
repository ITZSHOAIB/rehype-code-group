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
      "#ff7a2f",
      "#57301a",
      "#ff7a2f",
      "transparent",
      "#3a1c0c",
      "#f8c3a0",
    ],
  },
  {
    name: "Forest",
    values: ["#4ade80", "#1f5133", "#4ade80", "#12271a", "#1d4a2c", "#bbf7d0"],
  },
  {
    name: "Cobalt",
    values: [
      "#60a5fa",
      "#1e3a8a",
      "#60a5fa",
      "transparent",
      "transparent",
      "#bfdbfe",
    ],
  },
  {
    name: "Mono",
    values: ["#fafafa", "#52525b", "#fafafa", "#27272a", "#3f3f46", "#fafafa"],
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
    <div className="style-picker" data-home-reveal>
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
            <span aria-hidden="true" className="style-swatch" />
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
              <b key={theme.name}>{theme.values[index]}</b>
              {";\n"}
            </span>
          ))}
          {"}"}
        </code>
      </pre>
    </div>
  );
}
