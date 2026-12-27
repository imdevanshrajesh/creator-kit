"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CreatorKitSymbol } from "./creator-kit-logo";
import { HalftoneWordmark } from "./halftone-wordmark-footer";

export function SiteFooter() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    function syncTheme() {
      const attr = document.documentElement.getAttribute("data-theme");
      setTheme(attr === "light" ? "light" : "dark");
    }
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <footer className="mt-24 border-t border-[var(--line)] bg-[var(--bg)] pt-16">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[1.2fr_1fr] md:items-start md:gap-16">
          <div className="grid max-w-[22rem] gap-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-[var(--fg)]">
              <CreatorKitSymbol className="h-7 w-7" />
              <span className="font-display text-[1.02rem] font-bold tracking-[-0.03em]">
                CreatorKit
              </span>
              <span className="font-mono text-xs font-medium tracking-[0.04em] text-[var(--fg-muted)]">
                Studio
              </span>
            </Link>
            <p className="font-serif-editorial text-[1.35rem] leading-[1.35] text-[var(--fg-muted)]">
              Video production, agent skills, tool plugins, and developer workflows in one studio.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <p className="mb-3.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-[var(--fg-faint)]">
                Navigate
              </p>
              <ul className="grid gap-2 text-sm text-[var(--fg-muted)]">
                <li>
                  <Link href="/" className="transition-colors hover:text-[var(--fg)]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/stack" className="transition-colors hover:text-[var(--fg)]">
                    Development Stack
                  </Link>
                </li>
                <li>
                  <Link href="/skills" className="transition-colors hover:text-[var(--fg)]">
                    Skills
                  </Link>
                </li>
                <li>
                  <Link href="/integrations" className="transition-colors hover:text-[var(--fg)]">
                    Integrations
                  </Link>
                </li>
                <li>
                  <Link href="/applications" className="transition-colors hover:text-[var(--fg)]">
                    Applications
                  </Link>
                </li>
                <li>
                  <Link href="/docs" className="transition-colors hover:text-[var(--fg)]">
                    Documentation
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="mb-3.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-[var(--fg-faint)]">
                Pipeline
              </p>
              <ul className="grid gap-2 text-sm text-[var(--fg-muted)]">
                <li>
                  <Link href="/docs#video-pipeline" className="transition-colors hover:text-[var(--fg)]">
                    10-Stage Video Workflow
                  </Link>
                </li>
                <li>
                  <Link href="/skills/video-orchestrator" className="transition-colors hover:text-[var(--fg)]">
                    Video Orchestrator
                  </Link>
                </li>
                <li>
                  <Link href="/integrations#tool-plugins" className="transition-colors hover:text-[var(--fg)]">
                    Tool Plugins
                  </Link>
                </li>
                <li>
                  <Link href="/docs#cli-usage" className="transition-colors hover:text-[var(--fg)]">
                    CreatorKit Studio CLI
                  </Link>
                </li>
                <li>
                  <Link href="/docs#docker-sandboxes" className="transition-colors hover:text-[var(--fg)]">
                    Docker Sandboxes
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="mb-3.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-[var(--fg-faint)]">
                Repository
              </p>
              <ul className="grid gap-2 text-sm text-[var(--fg-muted)]">
                <li>
                  <a
                    href="https://github.com/imdevanshrajesh/creator-kit"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    CreatorKit Studio GitHub
                  </a>
                </li>
                <li>
                  <Link href="/docs#architecture" className="transition-colors hover:text-[var(--fg)]">
                    Architecture
                  </Link>
                </li>
                <li>
                  <Link href="/docs#supported-agents" className="transition-colors hover:text-[var(--fg)]">
                    Supported Agents
                  </Link>
                </li>
                <li>
                  <Link href="/docs#extending" className="transition-colors hover:text-[var(--fg)]">
                    Contributing
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-[var(--line)] pt-5 text-[0.88rem] text-[var(--fg-faint)] md:flex-row">
          <p>© 2026 CreatorKit Studio</p>
          <p>Video production pipeline, tool plugins &amp; curated open-source dev stack · MIT CLI</p>
        </div>
      </div>

      <div className="relative mt-6 w-full overflow-hidden leading-[0]">
        <HalftoneWordmark
          wordmark="creatorkit studio"
          preset={theme === "light" ? "paper" : "night"}
          palette={
            theme === "light"
              ? { background: "transparent", ink: "#161513", warm: "#c2361c" }
              : { background: "transparent", ink: "#f0ede6", warm: "#e9762b" }
          }
        />
      </div>
    </footer>
  );
}
