import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { McpServerEntry, SkillEntry } from "@creator-kit/catalogue";
import { HeroTerminal } from "@/components/hero-terminal";
import { getSharedCatalogue, getToolPlugins } from "@/lib/catalogue";

export const dynamic = "force-static";

const FOCUS_DOMAINS = [
  {
    index: "01",
    title: "10-stage video production",
    detail: "Checkpoint-driven workflow from verified research, script, and storyboard through Manim, Remotion, Blender, audio stems, DaVinci Resolve assembly, QC, and Obsidian archiving.",
  },
  {
    index: "02",
    title: "AI-assisted development",
    detail: "39 verified SKILL.md workflows across Antigravity, Codex, OpenCode, and Claude Code for video, planning, domain modeling, TDD, code review, and docs.",
  },
  {
    index: "03",
    title: "Cross-platform tool plugins",
    detail: "13 YAML system tool manifests (FFmpeg, Docker, Git, Node, Python, Obsidian, Ollama, VSCode, and more) runnable via ./creator-kit plugin or the native Go CLI.",
  },
  {
    index: "04",
    title: "3D, security & sandboxes",
    detail: "Blender 3D & Official Blender MCP, Remotion, Manim CE, Semgrep, OSV-Scanner, Betterleaks, Trivy, CodeQL, Playwright, and Docker Sandboxes (sbx).",
  },
];

export default function HomePage() {
  const catalogue = getSharedCatalogue();
  const plugins = getToolPlugins();
  const skills = catalogue.skills.skills as SkillEntry[];
  const servers = catalogue.mcp.servers as McpServerEntry[];
  const agents = Object.entries(catalogue.compatibility.agents).map(([id, info]) => ({
    id,
    name: info.name,
    projectDir: info.project_skills_dir,
    globalDir: info.global_skills_dir,
  }));

  const rows = [
    {
      num: "01",
      title: "Development Stack",
      summary: `${skills.length} skills, ${catalogue.tools.tools.length} tools & libraries, and ${agents.length} supported coding agents.`,
      href: "/stack",
      cta: "Explore stack",
    },
    {
      num: "02",
      title: "Agent Skills",
      summary: "Modular SKILL.md instructions for video production, planning, design, engineering, security, docs, and 3D animation.",
      href: "/skills",
      cta: "Browse skills",
    },
    {
      num: "03",
      title: "MCP, Plugins & Sandboxes",
      summary: `${servers.length} MCP servers, ${plugins.length} cross-platform YAML tool plugins, plus Docker Sandboxes (sbx).`,
      href: "/integrations",
      cta: "View integrations",
    },
    {
      num: "04",
      title: "Applications",
      summary: `${catalogue.applications.applications.length} verified desktop and web tools selected for coding, research, 3D, and media.`,
      href: "/applications",
      cta: "Open directory",
    },
  ];

  return (
    <div className="space-y-24">
      {/* Clean Editorial Hero */}
      <section className="space-y-7 pt-4">
        <div className="eyebrow">CreatorKit Studio / Video · Skills · Plugins · Dev Stack</div>

        <h1 className="font-display max-w-4xl text-[clamp(3rem,8vw,6rem)] font-bold leading-[0.94] tracking-[-0.045em] text-[var(--fg)]">
          CreatorKit Studio
          <span
            aria-hidden="true"
            className="ml-2 inline-block h-[0.22em] w-[0.22em] align-baseline bg-[#B65E40]"
          />
        </h1>

        <p className="max-w-2xl text-lg leading-relaxed text-[var(--fg-muted)]">
          Checkpoint-driven AI video production pipeline, 39 curated agent skills, 13 cross-platform
          system tool plugins, MCP integrations, security scanners, Docker Sandboxes, and official
          desktop applications in one unified studio.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/skills"
            className="inline-flex min-h-[2.85rem] items-center gap-2 rounded-full bg-[var(--invert)] px-5 py-2.5 text-[0.92rem] font-medium text-[var(--invert-fg)] transition-opacity hover:opacity-90"
          >
            <span>Explore Skills</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/docs#video-pipeline"
            className="inline-flex min-h-[2.85rem] items-center gap-2 rounded-full border border-[var(--line-strong)] px-5 py-2.5 text-[0.92rem] font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-hover)]"
          >
            <span>Video Pipeline</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="https://github.com/imdevanshrajesh/creator-kit"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[2.85rem] items-center gap-2 rounded-full border border-[var(--line)] px-5 py-2.5 text-[0.92rem] font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      {/* Zero-Clone CLI Install */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="eyebrow">Install all skills without cloning website code</div>
          <Link
            href="/docs#cli-usage"
            className="font-mono text-xs text-[var(--fg-muted)] underline-offset-4 hover:text-[var(--fg)] hover:underline"
          >
            CLI docs →
          </Link>
        </div>
        <HeroTerminal agents={agents} />
      </section>

      {/* Numbered Ecosystem Rows */}
      <section className="space-y-8 border-t border-[var(--line)] pt-16">
        <div className="space-y-4">
          <div className="eyebrow">What this selection includes</div>
          <h2 className="font-display max-w-2xl text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--fg)]">
            Four clean layers. Zero clutter.
          </h2>
        </div>

        <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {rows.map((row) => (
            <Link
              key={row.num}
              href={row.href}
              className="group grid grid-cols-1 gap-4 py-7 transition-colors hover:bg-[var(--surface-hover)] md:grid-cols-12 md:items-center md:px-4"
            >
              <div className="flex items-baseline gap-6 md:col-span-5">
                <span className="font-mono text-xs text-[var(--fg-faint)]">{row.num}</span>
                <h3 className="font-display text-[clamp(1.5rem,3vw,2.3rem)] font-bold leading-none tracking-[-0.04em] text-[var(--fg)]">
                  {row.title}
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-[var(--fg-muted)] md:col-span-5">
                {row.summary}
              </p>

              <div className="flex items-center gap-2 text-sm font-medium text-[var(--fg)] md:col-span-2 md:justify-end">
                <span>{row.cta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Core Disciplines */}
      <section className="space-y-8 border-t border-[var(--line)] pt-16">
        <div className="space-y-4">
          <div className="eyebrow">Scope &amp; workflow coverage</div>
          <h2 className="font-display max-w-2xl text-[clamp(2rem,4.5vw,3.2rem)] font-bold leading-[0.98] tracking-[-0.04em] text-[var(--fg)]">
            Built for everyday creation and engineering.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
          {FOCUS_DOMAINS.map((d) => (
            <div key={d.index} className="bg-[var(--bg)] p-6 sm:p-8">
              <div className="font-mono text-xs text-[var(--fg-faint)]">{d.index}</div>
              <h3 className="mt-3 text-base font-semibold text-[var(--fg)]">{d.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">{d.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
