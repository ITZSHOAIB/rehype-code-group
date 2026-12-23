"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackTabs } from "./track-tabs";

/** Slides the underline between tabs on whichever docs page is open. */
export function DocsTabs() {
  const pathname = usePathname();
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page has new tabs.
  useEffect(() => {
    const page = document.getElementById("nd-page");
    return page ? trackTabs(page) : undefined;
  }, [pathname]);
  return null;
}
