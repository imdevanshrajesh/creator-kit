# Design & Inspiration MCP Servers

MCP (Model Context Protocol) servers are configured in Antigravity's `mcp_config.json` — they are **never** installed into `.agents/skills/` or `~/.gemini/config/skills/`.

## Antigravity MCP Configuration Paths
- **Project scope**: `<workspace-root>/.agents/mcp_config.json`
- **Global scope**: `~/.gemini/config/mcp_config.json`

## Awwwards MCP (`INSANE0777/Awwwards-mcp`)
- **Type**: MCP Server (100% free & open-source, no API key or Awwwards account required)
- **License**: MIT
- **Repository**: https://github.com/INSANE0777/Awwwards-mcp
- **Dependencies**: Node.js `>= 22.13`, `npx`

Searches the Awwwards catalog, inspects site screenshots, and extracts design DNA (color palettes, typography, layout structure, and motion) to pair with design & taste skills (`ui-ux-pro-max`, `design-taste-frontend`, `hallmark`).

### 1. Configure `mcp_config.json`
Run the 1-click installer:

```bash
./creator-kit mcp install awwwards-mcp --scope global
# or for the current project only:
./creator-kit mcp install awwwards-mcp --scope project
```

Or copy [`mcp_config.example.json`](mcp_config.example.json) into `.agents/mcp_config.json` (project) or merge its `mcpServers` block into `~/.gemini/config/mcp_config.json` (global):

```json
{
  "mcpServers": {
    "awwwards": {
      "command": "npx",
      "args": [
        "-y",
        "awwwards-mcp"
      ]
    }
  }
}
```

### 2. Companion Skills (Optional, Recommended)
To add workflows for recreating layouts and capturing scroll motion:

```bash
npx skills add INSANE0777/awwwards-skills -a antigravity --copy -y
```

### 3. Live Screenshots & Motion Capture (Optional)
The `npx` configuration above provides search, design DNA, and existing screenshots out of the box. To record live scroll/hover animations on external URLs:

```bash
npm install -g awwwards-mcp playwright ffmpeg-static
npm exec --global -- playwright install chromium
```

If you install globally, point `"command"` in `mcp_config.json` to `"awwwards-mcp"` with `"args": []` instead of `"npx"`.

### Security & Privacy Notes
- Requires no API key or Awwwards account.
- If using optional Playwright live capture on external URLs, use isolated browser contexts rather than personal authenticated profiles.
