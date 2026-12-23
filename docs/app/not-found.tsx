import { HomeLayout } from "fumadocs-ui/layouts/home";
import type { Metadata } from "next";
import Link from "next/link";
import { baseOptions } from "@/lib/layout.shared";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <HomeLayout {...baseOptions()}>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start justify-center px-5 py-20 md:px-8">
        <h1 className="big-title">This tab is empty</h1>
        <p className="mt-6 max-w-md text-lg text-fd-muted-foreground">
          Error 404. The page you were looking for doesn't exist or has moved.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-xl bg-fd-secondary px-6 py-3.5 font-semibold hover:bg-fd-accent"
          >
            Home
          </Link>
          <Link
            href="/docs"
            className="rounded-xl bg-brand-orange px-6 py-3.5 font-semibold text-brand-ink hover:bg-brand-orange/85"
          >
            Documentation
          </Link>
        </div>
      </div>
    </HomeLayout>
  );
}
