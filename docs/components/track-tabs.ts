/**
 * Moves one underline between a group's tabs and tells its panel which way the
 * selection went. Without JavaScript, each tab draws its own underline.
 */
export function trackTabs(container: HTMLElement) {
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
