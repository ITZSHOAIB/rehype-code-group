"use client";

import { Roll } from "./roll";
import { useCopy } from "./use-copy";

const packageName = "rehype-code-group";

const labels = {
  idle: "Copy command",
  copied: "Copied",
  failed: "Couldn't copy",
} as const;

/** The install command as the headline. Lives in a tab of `install.mdx`. */
export function BigCommand({
  manager,
  verb,
}: {
  manager: string;
  verb: string;
}) {
  const { state, copy } = useCopy();
  const command = `${manager} ${verb} ${packageName}`;
  return (
    <div className="big-command" data-state={state}>
      <code>
        <span className="sr-only">{command}</span>
        <span aria-hidden="true" className="big-command-line">
          <Roll text={manager} className="big-command-manager" />{" "}
          <Roll text={verb} />
        </span>{" "}
        <span aria-hidden="true" className="big-command-name">
          <span>rehype-</span>
          <span>code-</span>
          <span>group</span>
        </span>
      </code>
      <button
        type="button"
        className="copy-button"
        aria-label={labels.idle}
        onClick={() => copy(command)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="copy-icon">
          <g className="copy-icon-sheets">
            <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
            <path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" />
          </g>
          <path className="copy-icon-check" d="m4.5 12.5 5 5 10-11" />
        </svg>
        <span aria-hidden="true" className="copy-labels">
          {Object.entries(labels).map(([key, label]) => (
            <span key={key} data-current={key === state || undefined}>
              {label}
            </span>
          ))}
        </span>
      </button>
      <span role="status" className="sr-only">
        {state === "idle" ? "" : labels[state]}
      </span>
    </div>
  );
}
