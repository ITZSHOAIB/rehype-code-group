import { HomeLayout } from "fumadocs-ui/layouts/home";
import { Hanken_Grotesk } from "next/font/google";
import { baseOptions } from "@/lib/layout.shared";

const grotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
});

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <HomeLayout
      {...baseOptions()}
      className={`${grotesk.variable} home-layout`}
      themeSwitch={{ enabled: false }}
    >
      {children}
    </HomeLayout>
  );
}
