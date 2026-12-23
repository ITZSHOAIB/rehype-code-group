import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { DocsTabs } from "@/components/docs-tabs";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";

export default function Layout({ children }: LayoutProps<"/docs">) {
  const { links, ...options } = baseOptions();
  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...options}
      // The page tree already covers the docs, so leave out the "Docs" link.
      links={links?.filter((link) => !("url" in link && link.url === "/docs"))}
    >
      {children}
      <DocsTabs />
    </DocsLayout>
  );
}
