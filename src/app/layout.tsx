import "./globals.css";
import type { Metadata } from "next";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { AppShell } from "@/components/SiteHeader";
import { lastActivityByTool } from "@/lib/lastactivity";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CLI Sessions",
  description: "Inspect, search, rename, and manage local AI CLI session logs",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("cli-sessions-theme");var theme=(t==="light"||t==="dark")?t:"dark";document.documentElement.dataset.theme=theme;}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const activity = await lastActivityByTool();
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-canvas font-sans text-ink">
        <AppShell activity={activity}>{children}</AppShell>
      </body>
    </html>
  );
}
