import Link from "next/link";
import { ArrowUpRight, ShieldAlert } from "lucide-react";
import type { McpServerEntry } from "@creator-kit/catalogue";
import { CopyCommand } from "@/components/copy-command";
import { getSharedCatalogue, getToolPlugins } from "@/lib/catalogue";

export const dynamic = "force-static";

export default function IntegrationsPage() {
  const catalogue = getSharedCatalogue();
  const servers = catalogue.mcp.servers as McpServerEntry[];
  const plugins = getToolPlugins();
  const sbxTool = catalogue.tools.tools.find((t) => t.id === "docker-sandboxes");

  return (
    <div className="space-y-12">
      <header className="max-w-3xl space-y-4 border-b border-[var(--line)] pb-8">
        <div className="eyebrow">03 / Integrations &amp; Plugins</div>
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--fg)]">
          MCP, Tool Plugins &amp; Sandboxes
        </h1>
        <p className="text-base leading-relaxed text-[var(--fg-muted)]">
          CreatorKit Studio&apos;s selection of Model Context Protocol (MCP) servers, cross-platform
          YAML tool plugins (<code className="font-mono text-[var(--fg)]">plugins/*.yaml</code>),
          and isolated Docker Sandboxes—never mixed into agent skill folders.
        </p>
      </header>

      {/* Config Paths */}
      <section className="grid grid-cols-1 gap-px overflow-hidden border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
        <div className="bg-[var(--bg)] p-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--fg-faint)]">
            Antigravity Project MCP Config
          </div>
          <div className="mt-1.5 font-mono text-sm text-[var(--fg)]">
            {catalogue.mcp.antigravity_config_paths.project}
          </div>
        </div>
        <div className="bg-[var(--bg)] p-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--fg-faint)]">
            Antigravity Global MCP Config
          </div>
          <div className="mt-1.5 font-mono text-sm text-[var(--fg)]">
            {catalogue.mcp.antigravity_config_paths.global}
          </div>
        </div>
      </section>

      {/* MCP Servers */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
          MCP Servers
        </h2>

        <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {servers.map((server, idx) => {
            const configJson = JSON.stringify({ mcpServers: server.mcp_config }, null, 2);
            const supported = (server.supported_agents || ["antigravity"]).map(
              (id) => catalogue.compatibility.agents[id]?.name || id
            );

            return (
              <article key={server.id} className="space-y-6 py-8">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-[var(--fg-faint)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">
                        {server.name}
                      </h3>
                      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--fg-faint)]">
                        {server.category}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--fg-muted)]">
                      {server.antigravity_note ||
                        server.latest_version ||
                        "Verified MCP server integration."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <a
                      href={server.repository}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono font-medium text-[var(--fg)] underline-offset-4 hover:underline"
                    >
                      <span>Repository</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    {server.official_docs ? (
                      <a
                        href={server.official_docs}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]"
                      >
                        <span>Official docs</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="space-y-3 text-sm text-[var(--fg-muted)]">
                    <div>
                      <span className="font-medium text-[var(--fg)]">Supported agents: </span>
                      {supported.join(", ")}
                    </div>
                    <div>
                      <span className="font-medium text-[var(--fg)]">Setup requirements: </span>
                      <span className="font-mono text-xs">{server.dependencies.join(", ")}</span>
                    </div>
                    <div>
                      <span className="font-medium text-[var(--fg)]">Licence: </span>
                      {server.license}
                    </div>
                    {server.setup_steps && server.setup_steps.length > 0 ? (
                      <div className="space-y-1.5 pt-1">
                        <div className="font-medium text-[var(--fg)]">Configuration steps:</div>
                        <ol className="list-decimal space-y-1 pl-4 text-xs leading-relaxed">
                          {server.setup_steps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--fg-faint)]">
                      mcp_config.json snippet
                    </div>
                    <pre className="overflow-x-auto rounded-[2px] border border-[var(--line)] bg-[var(--bg-elevated)] p-4 font-mono text-xs text-[var(--fg)]">
                      {configJson}
                    </pre>
                  </div>
                </div>

                {server.security_notes ? (
                  <div className="flex items-start gap-2.5 border-l-2 border-[var(--warning)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--fg-muted)]">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
                    <span>{server.security_notes}</span>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      {/* System Tool Plugins (YAML manifests shared with Go CLI) */}
      <section id="tool-plugins" className="scroll-mt-24 space-y-6 border-t border-[var(--line)] pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
              Cross-Platform Tool Plugins ({plugins.length})
            </h2>
            <p className="mt-1 text-sm text-[var(--fg-muted)]">
              Declarative YAML manifests under{" "}
              <code className="font-mono text-[var(--fg)]">plugins/</code> runnable via{" "}
              <code className="font-mono text-[var(--fg)]">./creator-kit plugin</code> or the Go CLI
              (<code className="font-mono text-[var(--fg)]">go run .</code>).
            </p>
          </div>
          <Link
            href="/docs#tool-plugins"
            className="font-mono text-xs text-[var(--fg-muted)] underline-offset-4 hover:text-[var(--fg)] hover:underline"
          >
            Plugin docs →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <CopyCommand command="./creator-kit plugin list" label="1. List all YAML plugins" compact />
          <CopyCommand command="./creator-kit plugin install ffmpeg --dry-run" label="2. Preview OS install" compact />
          <CopyCommand command="./creator-kit plugin run git version" label="3. Run plugin command" compact />
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
          {plugins.map((plugin) => (
            <article key={plugin.id} className="flex flex-col justify-between bg-[var(--bg)] p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-[var(--fg)]">{plugin.name}</h3>
                  <span className="rounded-[2px] border border-[var(--line)] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                    {plugin.type}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--fg-muted)]">
                  {plugin.description}
                </p>
              </div>
              <div className="mt-4 space-y-1 border-t border-[var(--line)] pt-3 font-mono text-[11px] text-[var(--fg-faint)]">
                <div className="truncate">macOS: {plugin.install.mac || "n/a"}</div>
                <div className="truncate">Win: {plugin.install.windows || "n/a"}</div>
                <div className="truncate">Linux: {plugin.install.linux || "n/a"}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Docker Sandboxes Integration */}
      {sbxTool ? (
        <section className="space-y-5 pt-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
              Docker Sandboxes (sbx CLI)
            </h2>
            <Link
              href="/docs#docker-sandboxes"
              className="font-mono text-xs text-[var(--fg-muted)] underline-offset-4 hover:text-[var(--fg)] hover:underline"
            >
              Full OS setup matrix →
            </Link>
          </div>

          <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{sbxTool.security_notes}</p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <CopyCommand command="creator-kit docker-sandbox status" label="1. Check host compatibility" compact />
            <CopyCommand command="creator-kit docker-sandbox install" label="2. Install sbx CLI" compact />
            <CopyCommand command="sbx login" label="3. Authenticate Docker manually" compact />
          </div>
        </section>
      ) : null}
    </div>
  );
}
