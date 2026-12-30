#!/usr/bin/env bash
# CreatorKit Studio CLI Standalone Installer (macOS & Linux)
# Installs the CreatorKit Studio TUI, CLI, video pipeline scripts, tool plugins, shared packages, catalogs, and custom skills.
#
# Quick install:
#   curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.sh | bash
#
# Install and immediately run a creator-kit command:
#   curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.sh | bash -s -- install --pack superpowers --agent antigravity --scope global

set -euo pipefail

if [ "$(uname -s 2>/dev/null || true)" = "Darwin" ]; then
  for _ck_bin in /opt/homebrew/bin /usr/local/bin; do
    if [ -d "${_ck_bin}" ] && [[ ":${PATH}:" != *":${_ck_bin}:"* ]]; then
      PATH="${_ck_bin}:${PATH}"
    fi
  done
  export PATH
fi

REPO_URL="${CREATOR_KIT_REPO_URL:-https://github.com/imdevanshrajesh/creator-kit}"
REPO_SLUG="${CREATOR_KIT_REPO_SLUG:-imdevanshrajesh/creator-kit}"
REF="${CREATOR_KIT_REF:-main}"
INSTALL_DIR="${CREATOR_KIT_HOME:-${HOME}/.creator-kit}"
BIN_DIR="${CREATOR_KIT_BIN_DIR:-${HOME}/.local/bin}"
LOCAL_SOURCE="${CREATOR_KIT_LOCAL_SOURCE:-}"
DRY_RUN="false"
PASSTHROUGH_ARGS=()

usage() {
  cat <<'EOF'
CreatorKit Studio CLI & TUI Standalone Installer (macOS & Linux)
Installs CreatorKit Studio TUI, CLI, video production pipeline tools, system tool plugins, shared packages, catalogs, and custom skills.

Usage:
  install.sh [OPTIONS] [-- CREATOR_KIT_ARGS...]

Options:
  --dir <path>           Install home directory (default: ~/.creator-kit)
  --bin-dir <path>       Executable symlink/wrapper directory (default: ~/.local/bin)
  --ref <branch|tag>     Git ref to install (default: main)
  --local-source <path>  Install from a local repo checkout (offline/testing)
  --dry-run              Preview actions without modifying disk
  --help, -h             Show this help message
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --dir)
      INSTALL_DIR="${2:-}"
      shift 2
      ;;
    --bin-dir)
      BIN_DIR="${2:-}"
      shift 2
      ;;
    --ref)
      REF="${2:-}"
      shift 2
      ;;
    --local-source)
      LOCAL_SOURCE="${2:-}"
      shift 2
      ;;
    --dry-run)
      DRY_RUN="true"
      shift
      ;;
    --help|-h)
      usage
      exit 0
      ;;
    --)
      shift
      while [ $# -gt 0 ]; do
        PASSTHROUGH_ARGS+=("$1")
        shift
      done
      ;;
    *)
      PASSTHROUGH_ARGS+=("$1")
      shift
      ;;
  esac
done

log_info() { printf '[INFO]  %s\n' "$*"; }
log_ok()   { printf '[OK]    %s\n' "$*"; }
log_warn() { printf '[WARN]  %s\n' "$*" >&2; }
log_err()  { printf '[ERROR] %s\n' "$*" >&2; }

if ! command -v node >/dev/null 2>&1; then
  log_warn "Node.js was not found. Node.js >= 20 is recommended (required for npx skills & MCP)."
fi

if [ "${DRY_RUN}" = "true" ]; then
  log_info "DRY-RUN: Would install Creator Kit CLI & TUI into '${INSTALL_DIR}'"
  log_info "DRY-RUN: Would link executable '${BIN_DIR}/creator-kit'"
  if [ ${#PASSTHROUGH_ARGS[@]} -gt 0 ]; then
    log_info "DRY-RUN: Would run: creator-kit ${PASSTHROUGH_ARGS[*]}"
  fi
  exit 0
fi

TMP_WORK="$(mktemp -d "${TMPDIR:-/tmp}/creator-kit-install.XXXXXX")"
trap 'rm -rf "${TMP_WORK}"' EXIT

STAGE_DIR="${TMP_WORK}/stage"
mkdir -p "${STAGE_DIR}"

copy_runtime_only() {
  local src="$1"
  local dst="$2"
  mkdir -p "${dst}"
  for item in creator-kit creator-kit.cmd creator-kit.ps1 package.json LICENSE THIRD_PARTY_NOTICES.md assets bin catalog config docs mcp packages plugins scripts skills templates workflows; do
    if [ -e "${src}/${item}" ]; then
      cp -R "${src}/${item}" "${dst}/${item}"
    fi
  done
  if [ -d "${src}/.agents/skills" ]; then
    mkdir -p "${dst}/.agents"
    cp -R "${src}/.agents/skills" "${dst}/.agents/skills"
  fi
}

INSTALL_COMMIT="archive"
if [ -n "${LOCAL_SOURCE}" ]; then
  if [ ! -d "${LOCAL_SOURCE}/catalog" ] || [ ! -d "${LOCAL_SOURCE}/scripts" ]; then
    log_err "Invalid local source '${LOCAL_SOURCE}': missing catalog/ or scripts/."
    exit 1
  fi
  log_info "Installing Creator Kit CLI from local source (${LOCAL_SOURCE})..."
  if [ -d "${LOCAL_SOURCE}/.git" ] && command -v git >/dev/null 2>&1; then
    INSTALL_COMMIT="$(git -C "${LOCAL_SOURCE}" rev-parse --short HEAD 2>/dev/null || echo "local")"
  else
    INSTALL_COMMIT="local"
  fi
  copy_runtime_only "${LOCAL_SOURCE}" "${STAGE_DIR}"
elif command -v git >/dev/null 2>&1; then
  log_info "Fetching Creator Kit CLI & TUI (${REPO_SLUG}@${REF})..."
  git clone --quiet --depth 1 --filter=blob:none --sparse --branch "${REF}" "${REPO_URL}.git" "${TMP_WORK}/repo"
  (
    cd "${TMP_WORK}/repo"
    git sparse-checkout set --cone .agents/skills assets bin catalog config docs mcp packages plugins scripts skills templates workflows >/dev/null 2>&1 || true
  )
  INSTALL_COMMIT="$(git -C "${TMP_WORK}/repo" rev-parse --short HEAD 2>/dev/null || echo "git")"
  copy_runtime_only "${TMP_WORK}/repo" "${STAGE_DIR}"
elif command -v curl >/dev/null 2>&1 && command -v tar >/dev/null 2>&1; then
  log_info "Downloading Creator Kit CLI archive (${REPO_SLUG}@${REF})..."
  TARBALL="${TMP_WORK}/creator-kit.tar.gz"
  curl -fsSL "https://github.com/${REPO_SLUG}/archive/refs/heads/${REF}.tar.gz" -o "${TARBALL}"
  mkdir -p "${TMP_WORK}/extracted"
  tar -xzf "${TARBALL}" -C "${TMP_WORK}/extracted" --strip-components=1
  copy_runtime_only "${TMP_WORK}/extracted" "${STAGE_DIR}"
else
  log_err "Either 'git' or 'curl' + 'tar' is required to download Creator Kit."
  exit 1
fi

UPDATED_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || echo "")"
cat > "${STAGE_DIR}/.creator-kit-meta.json" <<EOF
{
  "repo": "${REPO_SLUG}",
  "ref": "${REF}",
  "commit": "${INSTALL_COMMIT}",
  "updated_at": "${UPDATED_AT}"
}
EOF

rm -rf "${INSTALL_DIR}"
mkdir -p "$(dirname "${INSTALL_DIR}")"
mv "${STAGE_DIR}" "${INSTALL_DIR}"
chmod +x "${INSTALL_DIR}/creator-kit" "${INSTALL_DIR}/bin/creator-kit" "${INSTALL_DIR}/scripts/"*.sh 2>/dev/null || true

mkdir -p "${BIN_DIR}"
cat > "${BIN_DIR}/creator-kit" <<EOF
#!/usr/bin/env bash
exec "${INSTALL_DIR}/creator-kit" "\$@"
EOF
chmod +x "${BIN_DIR}/creator-kit"

log_ok "Installed CreatorKit Studio CLI & TUI runtime -> ${INSTALL_DIR}"
log_ok "Installed command wrapper -> ${BIN_DIR}/creator-kit"

if [ -d /opt/homebrew/bin ] && [ -w /opt/homebrew/bin ] && [ "${BIN_DIR}" = "${HOME}/.local/bin" ]; then
  ln -sf "${BIN_DIR}/creator-kit" /opt/homebrew/bin/creator-kit
  log_ok "Linked global Homebrew command -> /opt/homebrew/bin/creator-kit"
fi

case ":${PATH}:" in
  *":${BIN_DIR}:"*)
    ;;
  *)
    if [ ! -x /opt/homebrew/bin/creator-kit ]; then
      log_warn "'${BIN_DIR}' is not in your current PATH."
      printf 'Add it to your shell profile:\n  export PATH="%s:$PATH"\n' "${BIN_DIR}"
    fi
    ;;
esac

if [ ${#PASSTHROUGH_ARGS[@]} -gt 0 ]; then
  log_info "Running: creator-kit ${PASSTHROUGH_ARGS[*]}"
  exec "${BIN_DIR}/creator-kit" "${PASSTHROUGH_ARGS[@]}"
fi

printf '\nReady! Run from any project directory to launch the interactive TUI:\n'
printf '  creator-kit\n'
printf '  creator-kit install --pack superpowers --agent antigravity --scope global\n'
