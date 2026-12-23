"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * Moves one underline between a group's tabs and tells its panel which way the
 * selection went. Without JavaScript, each tab draws its own underline.
 */
function trackTabs(container: HTMLElement) {
  const lists = [
    ...container.querySelectorAll<HTMLElement>('[role="tablist"]'),
  ];
  const previous = new WeakMap<HTMLElement, number>();

  const place = (list: HTMLElement) => {
    const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
    const index = tabs.findIndex(
      (tab) => tab.getAttribute("aria-selected") === "true",
    );
    const tab = tabs[index];
    if (!tab) return;
    list.style.setProperty("--glide-x", `${tab.offsetLeft}px`);
    list.style.setProperty("--glide-y", `${tab.offsetTop}px`);
    list.style.setProperty("--glide-w", `${tab.offsetWidth}px`);
    list.style.setProperty("--glide-h", `${tab.offsetHeight}px`);
    list.setAttribute("data-glide", "");

    const last = previous.get(list);
    previous.set(list, index);
    if (last === undefined || last === index) return;
    list.parentElement?.style.setProperty(
      "--roll-from",
      index > last ? "105%" : "-105%",
    );
    // Bring a tab that is cut off on a phone into view.
    list.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
    });
  };

  const selection = new MutationObserver((records) => {
    const changed = new Set<HTMLElement>();
    for (const { target } of records) {
      const list = (target as Element).closest<HTMLElement>('[role="tablist"]');
      if (list) changed.add(list);
    }
    changed.forEach(place);
  });
  const size = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const list = target.closest<HTMLElement>('[role="tablist"]');
      if (list) place(list);
    }
  });
  for (const list of lists) {
    selection.observe(list, {
      attributeFilter: ["aria-selected"],
      subtree: true,
    });
    size.observe(list);
    for (const tab of list.children) size.observe(tab);
  }
  return () => {
    selection.disconnect();
    size.disconnect();
  };
}

/** Touch screens have no hover, so light the row in the middle of the screen. */
function lightRows(container: HTMLElement) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        entry.target.toggleAttribute("data-lit", entry.isIntersecting);
    },
    { rootMargin: "-45% 0px -45% 0px" },
  );
  for (const row of container.querySelectorAll("[data-light-row]"))
    observer.observe(row);
  return () => observer.disconnect();
}

/** Reveal once; server-rendered content stays visible without JavaScript. */
export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const stopTabs = trackTabs(container);
    const stopRows = lightRows(container);
    return () => {
      stopTabs();
      stopRows();
    };
  }, []);

  useEffect(() => {
    const container = root.current;
    if (!container || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = [
      ...container.querySelectorAll<HTMLElement>("[data-home-reveal]"),
    ];
    const reveal = (element: Element) =>
      element.removeAttribute("data-motion-pending");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08 },
    );

    if (!preference.matches) {
      for (const element of elements) {
        if (element.getBoundingClientRect().top < window.innerHeight - 24)
          continue;
        element.setAttribute("data-motion-pending", "");
        observer.observe(element);
      }
    }
    const showAll = () => {
      if (!preference.matches) return;
      observer.disconnect();
      elements.forEach(reveal);
    };
    const showFocused = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      for (const element of elements) {
        if (element.contains(event.target)) {
          reveal(element);
          observer.unobserve(element);
        }
      }
    };
    preference.addEventListener("change", showAll);
    container.addEventListener("focusin", showFocused);
    return () => {
      observer.disconnect();
      elements.forEach(reveal);
      preference.removeEventListener("change", showAll);
      container.removeEventListener("focusin", showFocused);
    };
  }, []);

  return (
    <div
      ref={root}
      className="home-page relative flex flex-1 flex-col overflow-x-clip"
    >
      {children}
    </div>
  );
}
