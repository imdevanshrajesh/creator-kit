# 🛠️ Tools, MCP Servers, Workflows & Applications

CreatorKit Studio strictly separates CLI tools, security scanners, UI/animation libraries, MCP servers, and desktop applications from Agent Skills.

## Security, Testing & Quality Tools ([`catalog/tools.json`](../catalog/tools.json))

| Tool | Category | License | Install / Usage |
| :--- | :--- | :--- | :--- |
| **Semgrep** | Security | `LGPL-2.1` / Rules `v1.0` | `brew install semgrep` (`--metrics=off`) |
| **OSV-Scanner** | Security | `Apache-2.0` | `brew install osv-scanner` |
| **Betterleaks** | Security | `MIT` | `brew install betterleaks` (Gitleaks successor) |
| **Gitleaks** | Security | `MIT` CLI | `brew install gitleaks` (*maintenance mode*) |
| **Trivy** | Security | `Apache-2.0` | `brew install trivy` (`>= v0.70.0` required) |
| **CodeQL** | Security | `MIT` / GH Terms | `brew install codeql` |
| **Playwright** | Testing | `Apache-2.0` | `npm init playwright@latest` |
| **ESLint** | Code Quality | `MIT` | `npm install --save-dev eslint` |
| **Prettier** | Code Quality | `MIT` | `npm install --save-dev --save-exact prettier` |
| **Lighthouse** | Performance | `Apache-2.0` | `npm install -g lighthouse` |

Run local security audits via [`tools/security/`](../tools/security/):

```bash
./tools/security/install-security-tools.sh --dry-run
./tools/security/run-local-audit.sh /path/to/project
```

## UI Component & Animation Libraries

- **UI Components**: `shadcn/ui`, `Magic UI`, `Aceternity UI`, `React Bits`
- **Animation**: `GSAP`, `Three.js`, `Rive`, `Lottie`
- **Infrastructure**: `GitHub Actions`, `Vercel`, `Docker Desktop`, `Docker Sandboxes (sbx)`

## MCP Servers ([`catalog/mcp-servers.json`](../catalog/mcp-servers.json))

| Server | Repository | License | Config Template |
| :--- | :--- | :--- | :--- |
| **Chrome DevTools MCP** | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | `BSD-3-Clause` | [`mcp/browser/mcp_config.example.json`](../mcp/browser/mcp_config.example.json) |
| **Playwright MCP** | [microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp) | `Apache-2.0` | [`catalog/mcp-servers.json`](../catalog/mcp-servers.json) |
| **Filesystem MCP** | [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers) | `MIT` | [`catalog/mcp-servers.json`](../catalog/mcp-servers.json) |
| **Git MCP (Local)** | [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers) | `MIT` | [`catalog/mcp-servers.json`](../catalog/mcp-servers.json) |
| **GitHub MCP Server** | [github/github-mcp-server](https://github.com/github/github-mcp-server) | `MIT` | [`catalog/mcp-servers.json`](../catalog/mcp-servers.json) |
| **Context7 MCP** | [upstash/context7](https://github.com/upstash/context7) | `MIT` | [`catalog/mcp-servers.json`](../catalog/mcp-servers.json) |
| **Sequential Thinking MCP** | [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers) | `MIT` | [`catalog/mcp-servers.json`](../catalog/mcp-servers.json) |
| **Official Blender MCP** | [lab/blender_mcp](https://projects.blender.org/lab/blender_mcp) | `GPL-3.0-or-later` | [`mcp/3d-animation/mcp_config.example.json`](../mcp/3d-animation/mcp_config.example.json) |
| **Awwwards MCP** | [INSANE0777/Awwwards-mcp](https://github.com/INSANE0777/Awwwards-mcp) | `MIT` | [`mcp/design/mcp_config.example.json`](../mcp/design/mcp_config.example.json) |

> Never attach browser MCP servers to a personal browser profile with active authenticated sessions.

## Engineering Workflows ([`workflows/`](../workflows/))

| Workflow | Focus | Guide |
| :--- | :--- | :--- |
| **Workflow A** | Greenfield project bootstrap & design gates | [`workflows/new-project.md`](../workflows/new-project.md) |
| **Planning** | Feature / refactor architecture deep-dive | [`workflows/planning.md`](../workflows/planning.md) |
| **Workflow B** | Marketing sites, landing pages & UI polish | [`workflows/website-development.md`](../workflows/website-development.md) |
| **Workflow C** | Full-stack Next.js + React + TypeScript + Supabase apps | [`workflows/application-development.md`](../workflows/application-development.md) |
| **Workflow D** | Pre-merge two-axis code review & quality checks | [`workflows/code-review.md`](../workflows/code-review.md) |
| **Workflow E** | Local scanners & sandboxed AI security audits | [`workflows/security-audit.md`](../workflows/security-audit.md) |
| **Workflow F** | Codebase-grounded documentation generation | [`workflows/documentation.md`](../workflows/documentation.md) |
| **Workflow G** | Staging/production pre-flight & human approval gate | [`workflows/deployment.md`](../workflows/deployment.md) |

## Applications Directory ([`catalog/applications.json`](../catalog/applications.json))

Curates **32 verified desktop & web applications** across 9 categories (*Browsing & Life*, *Coding & AI*, *Tools & Utilities*, *Research*, *Drawing & Animation*, *Recording & Editing*, *Music*, *Notes & Productivity*, *Socials*) browsable via `creator-kit` TUI (`8:Apps`) and CLI.

## Security Tools & Resources ([`catalog/resources.json`](../catalog/resources.json))

Curates **12 security tools, labs, detection rules & reference repositories** (Vulhub, Capa, CyberChef, mitmproxy, TruffleHog, PayloadsAllTheThings, InternalAllTheThings, HardwareAllTheThings, Web Check, Sigma, SysReptor, Exegol) browsable via `creator-kit` TUI (`9:Resources`).
