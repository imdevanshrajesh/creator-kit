import type { Metadata } from "next";
import "./globals.css";
import type { ApplicationEntry, McpServerEntry, SkillEntry } from "@creator-kit/catalogue";
import type { PaletteItem } from "@/components/command-palette";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSharedCatalogue, getToolPlugins } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "CreatorKit Studio — Video Pipeline, Agent Skills, Tool Plugins & Dev Stack",
  description:
    "Checkpoint-driven AI video production pipeline, 39 curated agent skills, 13 cross-platform YAML tool plugins, MCP integrations, Docker Sandboxes setup, and official applications directory by CreatorKit Studio.",
  icons: {
    icon: "/creatorkit-studio-mark.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const catalogue = getSharedCatalogue();
  const plugins = getToolPlugins();

  const paletteItems: PaletteItem[] = [
    { id: "nav-home", title: "Home", subtitle: "CreatorKit Studio overview, video pipeline & CLI quickstart", group: "Pages", href: "/" },
    { id: "nav-stack", title: "Development Stack", subtitle: "All agents, skills, tool plugins, tools & MCP servers", group: "Pages", href: "/stack" },
    { id: "nav-skills", title: "Skills", subtitle: "Browse video & developer skills by category", group: "Pages", href: "/skills" },
    { id: "nav-int", title: "Integrations", subtitle: "MCP servers, 13 YAML tool plugins & Docker Sandboxes (sbx)", group: "Pages", href: "/integrations" },
    { id: "nav-apps", title: "Applications", subtitle: "27 curated desktop & web applications", group: "Pages", href: "/applications" },
    { id: "nav-docs", title: "Documentation", subtitle: "Video pipeline, tool plugins, CLI, Docker Sandboxes & Vercel", group: "Pages", href: "/docs" },
    { id: "ext-github", title: "CreatorKit Studio GitHub", subtitle: "imdevanshrajesh/creator-kit repository", group: "Pages", href: "https://github.com/imdevanshrajesh/creator-kit", external: true },
    ...(catalogue.skills.skills as SkillEntry[]).map((s) => ({
      id: `skill-${s.id}`,
      title: s.name,
      subtitle: `${s.category} · ${s.purpose}`,
      group: "Skills" as const,
      href: `/skills/${s.id}`,
    })),
    ...(catalogue.mcp.servers as McpServerEntry[]).map((m) => ({
      id: `mcp-${m.id}`,
      title: m.name,
      subtitle: m.antigravity_note || m.latest_version || "MCP integration",
      group: "Integrations" as const,
      href: "/integrations",
    })),
    ...plugins.map((p) => ({
      id: `plugin-${p.id}`,
      title: `${p.name} Plugin`,
      subtitle: `${p.type} · ${p.description}`,
      group: "Integrations" as const,
      href: "/integrations#tool-plugins",
    })),
    ...(catalogue.applications.applications as ApplicationEntry[]).map((a) => ({
      id: `app-${a.id}`,
      title: a.name,
      subtitle: `${a.category} · ${a.platforms.join(", ")}`,
      group: "Applications" as const,
      href: a.url,
      external: true,
    })),
  ];

  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;1,400&family=Source+Serif+4:wght@400;500;600&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased">
        <SiteHeader paletteItems={paletteItems} />
        <main className="mx-auto max-w-[1180px] px-5 pb-20 pt-8 sm:px-10 sm:pt-14">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
