import type { Element, ElementContent, Root, RootContent } from "hast";
import { toString as hastToString } from "hast-util-to-string";
import {
  type CodeGroupTab,
  createCodeGroupElement,
} from "../elements/index.js";
import type { ClassNames, LabelResolver } from "../options.js";
import type { ReportWarning } from "../transform.js";
import { closingQuoteFor } from "./quotes.js";

type Parent = Element | Root;

const outerStart = /^:::: code-group(?:\s+(.*))?$/;
const compactStart = /^::: code-group(?!\S)/;
const tabStart = /^::: code-tab(?:\s+(.*))?$/;

const markerText = (node: RootContent | undefined): string | undefined =>
  node?.type === "element" && node.tagName === "p"
    ? hastToString(node).trim()
    : undefined;

const isAttributeNameCharacter = (character: string | undefined) => {
  if (!character) return false;
  const code = character.charCodeAt(0);
  return (
    (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 90) ||
    character === "_" ||
    character === "-" ||
    (code >= 97 && code <= 122)
  );
};

const parseAttributes = (value = "") => {
  const attributes = new Map<string, string>();
  let cursor = 0;

  while (cursor < value.length) {
    while (/\s/.test(value[cursor] ?? "")) cursor += 1;

    const keyStart = cursor;
    while (isAttributeNameCharacter(value[cursor])) cursor += 1;
    if (keyStart === cursor || value[cursor] !== "=") {
      cursor = keyStart + 1;
      continue;
    }

    const key = value.slice(keyStart, cursor);
    cursor += 1;
    const closingQuote = closingQuoteFor(value[cursor]);

    if (closingQuote) {
      cursor += 1;
      let parsed = "";
      let closed = false;
      while (cursor < value.length) {
        const character = value[cursor];
        if (character === closingQuote) {
          cursor += 1;
          closed = true;
          break;
        }
        if (character === "\\" && cursor + 1 < value.length) {
          const escaped = value[cursor + 1];
          parsed +=
            escaped === "\\" || escaped === '"' || escaped === "'"
              ? escaped
              : `\\${escaped}`;
          cursor += 2;
          continue;
        }
        parsed += character;
        cursor += 1;
      }
      if (!closed) break;
      attributes.set(key, parsed);
      continue;
    }

    const valueStart = cursor;
    while (cursor < value.length && !/\s/.test(value[cursor] ?? "")) {
      cursor += 1;
    }
    if (valueStart < cursor) {
      attributes.set(key, value.slice(valueStart, cursor));
    }
  }

  return attributes;
};

const isWhitespace = (node: RootContent) =>
  node.type === "text" && node.value.trim() === "";

const asElementContent = (nodes: RootContent[]): ElementContent[] =>
  nodes.filter((node): node is ElementContent => node.type !== "doctype");

/** Name the node found where a `code-tab` should be. */
const describeNode = (node: RootContent): string => {
  const text = markerText(node);
  if (text !== undefined) {
    return `"${text.length > 40 ? `${text.slice(0, 40)}…` : text}"`;
  }
  return node.type === "element" ? `a <${node.tagName}> element` : "other text";
};

/**
 * Find the marker where a tab stops: its closing `:::`, or any marker that
 * can't be inside a tab. A `:::` that closes a compact group in the tab is
 * skipped.
 */
const findTabStop = (parent: Parent, startIndex: number): number => {
  let openGroups = 0;
  let index = startIndex;
  for (; index < parent.children.length; index += 1) {
    const text = markerText(parent.children[index]);
    if (text === undefined) continue;
    if (text === "::::" || tabStart.test(text) || outerStart.test(text)) break;
    if (compactStart.test(text)) openGroups += 1;
    if (text === ":::") {
      if (openGroups === 0) break;
      openGroups -= 1;
    }
  }
  return index;
};

const NEVER_CLOSED = "is never closed. End it with";

export const transformRichGroups = (
  parent: Parent,
  classNames: ClassNames,
  idPrefix: string,
  startingId: number,
  resolveLabel: LabelResolver,
  reportWarning: ReportWarning,
): number => {
  let transformed = 0;

  for (let index = 0; index < parent.children.length; index += 1) {
    const node = parent.children[index];
    const startMatch = markerText(node)?.match(outerStart);
    if (!startMatch) {
      if (node.type === "element") {
        transformed += transformRichGroups(
          node,
          classNames,
          idPrefix,
          startingId + transformed,
          resolveLabel,
          reportWarning,
        );
      }
      continue;
    }

    const groupAttributes = parseAttributes(startMatch[1]);
    const tabs: CodeGroupTab[] = [];
    let cursor = index + 1;
    let endIndex = -1;
    let problem = `Code group ${NEVER_CLOSED} "::::" in its own paragraph.`;

    while (cursor < parent.children.length) {
      while (
        cursor < parent.children.length &&
        isWhitespace(parent.children[cursor])
      ) {
        cursor += 1;
      }

      const current = parent.children[cursor];
      if (!current) break;
      const currentText = markerText(current);
      if (currentText === "::::") {
        endIndex = cursor;
        break;
      }

      const currentTab = currentText?.match(tabStart);
      if (!currentTab) {
        problem = `Code group can only contain "::: code-tab" blocks, but has ${describeNode(current)}.`;
        break;
      }
      const tabAttributes = parseAttributes(currentTab[1]);
      const label = tabAttributes.get("label");
      if (!label) {
        problem = `Code group tab ${tabs.length + 1} has no label.`;
        break;
      }

      const contentStart = cursor + 1;
      cursor = findTabStop(parent, contentStart);
      const stopText = markerText(parent.children[cursor]);
      if (stopText !== ":::") {
        const tab = `Code group tab ${tabs.length + 1}`;
        problem =
          stopText && outerStart.test(stopText)
            ? `${tab} can't contain another "::::" group. Use "::: code-group" inside a tab.`
            : `${tab} ${NEVER_CLOSED} ":::" in its own paragraph.`;
        break;
      }

      tabs.push({
        children: asElementContent(
          parent.children.slice(contentStart, cursor) as RootContent[],
        ),
        label: resolveLabel(label),
        value: tabAttributes.get("value") ?? label,
      });
      cursor += 1;
    }

    if (endIndex < 0 || tabs.length === 0) {
      if (endIndex >= 0) problem = 'Code group has no "::: code-tab" blocks.';
      reportWarning(problem, node as Element, "syntax");
      continue;
    }

    const group = createCodeGroupElement(
      tabs,
      classNames,
      `${idPrefix}-${startingId + transformed}`,
      groupAttributes.get("label") ?? "Code examples",
      groupAttributes.get("default"),
    );
    const sync = groupAttributes.get("sync");
    const declaredPersistence = groupAttributes.get("persist");
    const persist =
      declaredPersistence === "local" || declaredPersistence === "url"
        ? declaredPersistence
        : undefined;
    const declaredOrientation = groupAttributes.get("orientation");
    const orientation =
      declaredOrientation === "horizontal" || declaredOrientation === "vertical"
        ? declaredOrientation
        : undefined;
    if (sync) group.properties["data-rcg-sync"] = sync;
    if (persist) group.properties["data-rcg-persist"] = persist;
    if (orientation) {
      group.properties["data-rcg-orientation"] = orientation;
      const tabList = group.children[0];
      if (tabList?.type === "element") {
        tabList.properties["aria-orientation"] = orientation;
      }
    }

    parent.children.splice(index, endIndex - index + 1, group);
    transformed += 1;
  }

  return transformed;
};
