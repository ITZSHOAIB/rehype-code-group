import type { Element, Root } from "hast";
import { toString as hastToString } from "hast-util-to-string";
import { visit } from "unist-util-visit";
import type { ReportWarning } from "../transform.js";
import { isStartDelimiterNode } from "./delimiters.js";

const MARKER_REGEX = /^(:{3,}\s*code-group)(?![\w-])(.*)/;
const LABELS_REGEX = /^\s+labels=\[[^\]]+\](.*)$/;

/** Describe why the plugin couldn't read the group this marker opens. */
const describeProblem = (node: Element): string | undefined => {
  // A marker in inline code is prose about the syntax, not a group.
  const [firstChild] = node.children;
  if (firstChild?.type !== "text") return undefined;

  const text = hastToString(node).trim();
  const match = text.match(MARKER_REGEX);
  if (!match) return undefined;
  const [, marker, rest] = match;

  if (marker !== "::: code-group" && marker !== ":::: code-group") {
    return `Code group must start with "::: code-group" or ":::: code-group", but starts with "${marker}".`;
  }
  if (text.includes("\n")) {
    return "Code group marker must be in its own paragraph. Add a blank line after it.";
  }
  // Rich groups are read everywhere except in these two places.
  if (marker === ":::: code-group") {
    return 'Code group with "::::" can\'t be inside an MDX component or another group. Move it out, or use "::: code-group" in the component.';
  }
  if (isStartDelimiterNode(node)) {
    return 'Code group is never closed. End it with ":::" in its own paragraph.';
  }

  const extra = rest.match(LABELS_REGEX)?.[1].trim();
  return extra
    ? `Code group can't have anything after labels=[…], but has "${extra}". For other attributes, use ":::: code-group" with "::: code-tab" blocks.`
    : "Code group has no labels=[…]. If you use the remark plugin, give every code fence a [label] instead.";
};

/**
 * Report every group marker still in the tree after the transform, except the
 * ones already reported. Without this, a typo only shows up as raw `:::` text.
 */
export const reportUnreadGroups = (
  tree: Root,
  reported: ReadonlySet<Element>,
  reportWarning: ReportWarning,
) => {
  visit(tree, "element", (node) => {
    if (node.tagName !== "p" || reported.has(node)) return;
    const problem = describeProblem(node);
    if (problem) reportWarning(problem, node, "syntax");
  });
};
