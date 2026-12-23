"use client";

import { useState } from "react";
import { useCopy } from "./use-copy";

const managers = [
  { name: "npm", verb: "install" },
  { name: "pnpm", verb: "add" },
  { name: "yarn", verb: "add" },
  { name: "bun", verb: "add" },
];

const results = { idle: "", copied: "Copied", failed: "Couldn't copy" };

function Row({ name, command }: { name: string; command: string }) {
  const { state, copy } = useCopy();
  return (
    <li>
      <button
        type="button"
        className="package-row"
        data-state={state}
        onClick={() => copy(command)}
      >
        <span aria-hidden="true" className="package-manager">
          {name}
        </span>
        <span className="package-command">
          <span className="sr-only">Copy </span>
          <code>{command}</code>
          <span aria-hidden="true" className="package-result">
            {results[state]}
          </span>
        </span>
      </button>
      <span role="status" className="sr-only">
        {results[state]}
      </span>
    </li>
  );
}

/** One editable npm command and the four the plugin writes from it. */
export function PackageRows() {
  const [value, setValue] = useState("vitest");
  const target = value.trim() || "vitest";
  return (
    <div className="packages" data-home-reveal>
      <div className="packages-source">
        <code>
          {"```sh "}
          <b>npm2yarn</b>
        </code>
        <label>
          <code>npm install -D </code>
          <input
            type="text"
            aria-label="Package name"
            value={value}
            placeholder="vitest"
            maxLength={40}
            size={Math.max(value.length, 6)}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={(event) => setValue(event.target.value)}
          />
        </label>
        <code>{"```"}</code>
        <p>Type any package name. Tap a row to copy it.</p>
      </div>
      <ul className="package-rows">
        {managers.map(({ name, verb }) => (
          <Row
            key={name}
            name={name}
            command={`${name} ${verb} -D ${target}`}
          />
        ))}
      </ul>
    </div>
  );
}
