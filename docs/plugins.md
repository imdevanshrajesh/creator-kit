# 🔌 Cross-Platform Tool Plugins & Go CLI

CreatorKit Studio integrates a declarative **System Tool & Plugin Manager** (originally OneApp) backed by YAML manifests in [`plugins/`](../plugins/).

Every plugin manifest works with **both**:
1. **The unified CreatorKit Studio CLI** (`./creator-kit plugin ...` via [`packages/core/plugins.mjs`](../packages/core/plugins.mjs), requires only Node.js)
2. **The native Go CLI** (`go run . ...` via [`main.go`](../main.go), [`cmd/`](../cmd/), [`internal/`](../internal/), and [`pkg/`](../pkg/))

## Usage via `./creator-kit plugin`

```bash
# List all 13 bundled tool plugins and OS-specific install commands
./creator-kit plugin list

# Inspect a single plugin manifest as JSON
./creator-kit plugin info ffmpeg

# Run a named command from a plugin manifest
./creator-kit plugin run git version
./creator-kit plugin run python version

# Preview or install one or more tools via Homebrew / Winget / APT / Snap
./creator-kit plugin install ffmpeg,obsidian --dry-run
./creator-kit plugin install ffmpeg

# Preview or run OS package manager cleanup
./creator-kit plugin cleanup --dry-run
./creator-kit plugin clear-failed
```

## Usage via Native Go CLI (`go.mod` module `creatorkit-studio`)

If Go (`>= 1.22`) is installed on your machine, you can also build or run the native binary directly:

```bash
go build -o creatorkit-studio .
./creatorkit-studio list
./creatorkit-studio run git version
./creatorkit-studio install --apps ffmpeg,git
./creatorkit-studio cleanup
./creatorkit-studio version
```

## Bundled Tool Plugins (13 Manifests)

| Plugin ID | Name | Category | macOS | Windows | Linux |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `curl` | Curl | `util` | `brew install curl` | `winget install -e --id curl.curl` | `sudo apt install -y curl` |
| `docker` | Docker | `container` | `brew install --cask docker` | `winget install -e --id Docker.DockerDesktop` | `sudo apt install -y docker.io docker-compose` |
| `ffmpeg` | FFmpeg | `media` | `brew install ffmpeg` | `winget install -e --id Gyan.FFmpeg` | `sudo apt install -y ffmpeg` |
| `git` | Git | `vcs` | `brew install git` | `winget install -e --id Git.Git` | `sudo apt install -y git` |
| `github-cli` | GitHub CLI | `vcs` | `brew install gh` | `winget install -e --id GitHub.cli` | `sudo apt install -y gh` |
| `java` | Java | `runtime` | `brew install openjdk` | `winget install -e --id EclipseAdoptium.Temurin.17.JDK` | `sudo apt install -y openjdk-17-jdk` |
| `node` | NodeJS | `runtime` | `brew install node` | `winget install -e --id OpenJS.NodeJS` | `sudo apt install -y nodejs npm` |
| `obsidian` | Obsidian | `notes` | `brew install --cask obsidian` | `winget install -e --id Obsidian.Obsidian` | `sudo snap install obsidian --classic` |
| `ollama` | Ollama | `ai` | `brew install ollama/tap/ollama` | `winget install -e --id Ollama.Ollama` | `curl -fsSL https://ollama.com/install.sh \| sh` |
| `postman` | Postman | `api` | `brew install --cask postman` | `winget install -e --id Postman.Postman` | `sudo snap install postman` |
| `python` | Python | `runtime` | `brew install python` | `winget install -e --id Python.Python.3.11` | `sudo apt install -y python3 python3-pip` |
| `vim` | Vim | `editor` | `brew install vim` | `winget install -e --id vim.vim` | `sudo apt install -y vim` |
| `vscode` | VSCode | `editor` | `brew install --cask visual-studio-code` | `winget install -e --id Microsoft.VisualStudioCode` | `sudo apt install -y code` |

## Authoring a Custom Plugin

Drop a new `.yaml` file into `plugins/` following this schema:

```yaml
name: Blender
type: 3d
description: "Open-source 3D creation suite"
install:
  mac: "brew install --cask blender"
  windows: "winget install -e --id BlenderFoundation.Blender"
  linux: "sudo snap install blender --classic"
commands:
  run: "blender"
  version: "blender --version"
```

Both `./creator-kit plugin list`, the Go CLI, and the companion Next.js site (`/integrations#tool-plugins`) pick up new YAML manifests automatically.
