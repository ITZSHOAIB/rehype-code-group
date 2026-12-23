"use client";
import { RootProvider } from "fumadocs-ui/provider/next";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import SearchDialog from "@/components/search";

export function Provider({ children }: { children: ReactNode }) {
  // The homepage is designed dark only. Docs pages keep the reader's theme.
  const isHome = usePathname() === "/";
  return (
    <RootProvider
      search={{ SearchDialog }}
      theme={{ forcedTheme: isHome ? "dark" : undefined }}
    >
      {children}
    </RootProvider>
  );
}
