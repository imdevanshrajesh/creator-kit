#!/usr/bin/env bash
# Automated Test Suite for Creator Kit (Video Production Pipeline + AI Developer Stack)
# Runs strictly inside an isolated temporary directory — NEVER modifies ~/.gemini/config/skills.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/creator-kit-test.XXXXXX")"
trap 'rm -rf "${TMP_DIR}"' EXIT

PASS=0
FAIL=0

assert_ok() {
  local name="$1"
  shift
  if "$@" >/dev/null 2>&1; then
    printf '[PASS] %s\n' "${name}"
    PASS=$((PASS + 1))
  else
    printf '[FAIL] %s\n' "${name}" >&2
    FAIL=$((FAIL + 1))
  fi
}

assert_fail() {
  local name="$1"
  shift
  if "$@" >/dev/null 2>&1; then
    printf '[FAIL] %s (expected non-zero exit)\n' "${name}" >&2
    FAIL=$((FAIL + 1))
  else
    printf '[PASS] %s\n' "${name}"
    PASS=$((PASS + 1))
  fi
}

echo "=== Running Creator Kit Test Suite ==="
echo "Isolated temp dir: ${TMP_DIR}"

# 1. Syntax checks on all scripts, ./creator-kit, and scripts/creator_stack.mjs
for s in "${REPO_ROOT}"/install.sh "${REPO_ROOT}"/creator-kit "${REPO_ROOT}"/scripts/*.sh "${REPO_ROOT}"/scripts/lib/*.sh "${REPO_ROOT}"/tools/security/*.sh "${REPO_ROOT}"/tests/*.sh; do
  assert_ok "Bash syntax check: $(basename "${s}")" bash -n "${s}"
done
if command -v node >/dev/null 2>&1; then
  assert_ok "Node.js syntax check: creator_stack.mjs" node --check "${REPO_ROOT}/scripts/creator_stack.mjs"
  for m in "${REPO_ROOT}"/packages/*/*.mjs; do
    assert_ok "Node.js syntax check: $(basename "${m}")" node --check "${m}"
  done
fi

# 1b. Removed video project manager checks & GPL-3.0-or-later license checks
assert_ok "Video project manager scripts and config are removed" \
  test ! -e "${REPO_ROOT}/bin/creator-kit" -a ! -e "${REPO_ROOT}/scripts/creator.py" -a ! -e "${REPO_ROOT}/config/creator-kit.config.json"
assert_ok "LICENSE is GNU GPLv3 and package.json + custom skills use GPL-3.0-or-later" \
  bash -c 'grep -q "GNU GENERAL PUBLIC LICENSE" "$1/LICENSE" && grep -q "Version 3" "$1/LICENSE" && grep -q "GPL-3.0-or-later" "$1/package.json" && node -e "import(\"$1/packages/catalogue/index.mjs\").then(m => { const c = m.loadCatalogue(); if (c.skills.skills.filter(s => s.install_method === \"local-copy\").some(s => s.license !== \"GPL-3.0-or-later\")) process.exit(1); })"' _ "${REPO_ROOT}"

# 2. Verify script passes on repo catalogs and custom SKILL.md files (including all 11 video-* skills)
assert_ok "verify.sh validates catalogs and custom skills" \
  "${REPO_ROOT}/scripts/verify.sh" --scope project --project-dir "${TMP_DIR}/proj1"

# 3. Dry-run --all leaves target directory untouched
assert_ok "install.sh --all --dry-run succeeds" \
  "${REPO_ROOT}/scripts/install.sh" --all --dry-run --project-dir "${TMP_DIR}/proj_dry"
assert_ok "dry-run did not create .agents/skills" test ! -d "${TMP_DIR}/proj_dry/.agents/skills"

# 4. Individual custom skill install (project scope)
mkdir -p "${TMP_DIR}/proj_custom"
assert_ok "install.sh installs custom skill creator-kit-project-documentation" \
  "${REPO_ROOT}/scripts/install.sh" --skill creator-kit-project-documentation --project-dir "${TMP_DIR}/proj_custom"
assert_ok "SKILL.md exists at .agents/skills/creator-kit-project-documentation/SKILL.md" \
  test -f "${TMP_DIR}/proj_custom/.agents/skills/creator-kit-project-documentation/SKILL.md"
assert_ok "manifest records creator-kit-project-documentation" \
  grep -q '"creator-kit-project-documentation"' "${TMP_DIR}/proj_custom/.agents/skills/.creator-kit-manifest.json"

# 4b. Video category install (all 11 core Creator Kit video-* skills)
mkdir -p "${TMP_DIR}/proj_video"
assert_ok "./creator-kit install --category video installs all 11 video production skills" \
  "${REPO_ROOT}/creator-kit" install --category video --project-dir "${TMP_DIR}/proj_video"
assert_ok "video-orchestrator SKILL.md installed" \
  test -f "${TMP_DIR}/proj_video/.agents/skills/video-orchestrator/SKILL.md"
assert_ok "video-obsidian-archivist SKILL.md installed" \
  test -f "${TMP_DIR}/proj_video/.agents/skills/video-obsidian-archivist/SKILL.md"
assert_ok "./creator-kit verify passes on installed video skills" \
  "${REPO_ROOT}/creator-kit" verify --project-dir "${TMP_DIR}/proj_video"

# 5. Category install (documentation) & dry-run for design/security
mkdir -p "${TMP_DIR}/proj_cat"
assert_ok "install.sh --category documentation installs custom skill" \
  "${REPO_ROOT}/scripts/install.sh" --category documentation --project-dir "${TMP_DIR}/proj_cat"
assert_ok "install.sh --category design --dry-run succeeds" \
  "${REPO_ROOT}/scripts/install.sh" --category design --dry-run --project-dir "${TMP_DIR}/proj_cat"
assert_ok "install.sh --category security --dry-run succeeds" \
  "${REPO_ROOT}/scripts/install.sh" --category security --dry-run --project-dir "${TMP_DIR}/proj_cat"

# 6. Isolated global scope test via ANTIGRAVITY_GLOBAL_SKILLS_DIR (never touches real ~/.gemini)
export ANTIGRAVITY_GLOBAL_SKILLS_DIR="${TMP_DIR}/fake_global_skills"
assert_ok "install.sh --skill manim-development --scope global (isolated)" \
  "${REPO_ROOT}/scripts/install.sh" --skill manim-development --scope global
assert_ok "global SKILL.md exists in isolated fake global dir" \
  test -f "${ANTIGRAVITY_GLOBAL_SKILLS_DIR}/manim-development/SKILL.md"
assert_ok "verify.sh passes on isolated global scope" \
  "${REPO_ROOT}/scripts/verify.sh" --scope global

# 7. Existing unmanaged skill preservation (MUST NOT overwrite or uninstall)
mkdir -p "${TMP_DIR}/proj_preserve/.agents/skills/creator-kit-project-documentation"
echo "USER CUSTOM CONTENT" > "${TMP_DIR}/proj_preserve/.agents/skills/creator-kit-project-documentation/SKILL.md"
assert_ok "install.sh skips unmanaged existing skill even with --force" \
  "${REPO_ROOT}/scripts/install.sh" --skill creator-kit-project-documentation --force --project-dir "${TMP_DIR}/proj_preserve"
assert_ok "unmanaged existing SKILL.md content preserved intact" \
  grep -q "USER CUSTOM CONTENT" "${TMP_DIR}/proj_preserve/.agents/skills/creator-kit-project-documentation/SKILL.md"
assert_fail "uninstall.sh refuses to remove unmanaged skill" \
  "${REPO_ROOT}/scripts/uninstall.sh" --skill creator-kit-project-documentation --project-dir "${TMP_DIR}/proj_preserve"
assert_ok "unmanaged skill still exists after rejected uninstall" \
  test -f "${TMP_DIR}/proj_preserve/.agents/skills/creator-kit-project-documentation/SKILL.md"

# 8. Reject installing tools / MCP servers as Agent Skills
assert_fail "install.sh rejects Security Tool (semgrep) as Agent Skill" \
  "${REPO_ROOT}/scripts/install.sh" --skill semgrep --project-dir "${TMP_DIR}/proj_custom"
assert_fail "install.sh rejects Development Tool (playwright) as Agent Skill" \
  "${REPO_ROOT}/scripts/install.sh" --skill playwright --project-dir "${TMP_DIR}/proj_custom"
assert_fail "install.sh rejects MCP Server (chrome-devtools-mcp) as Agent Skill" \
  "${REPO_ROOT}/scripts/install.sh" --skill chrome-devtools-mcp --project-dir "${TMP_DIR}/proj_custom"

# 9. Safely skip unverified skill without failing (via isolated temp catalog)
cat > "${TMP_DIR}/unverified-skills.json" <<'JSON'
{
  "schema_version": "1.0.0",
  "skills": [
    {
      "id": "unverified-demo",
      "name": "Unverified Demo",
      "category": "planning",
      "status": "unverified",
      "repository": "https://github.com/example/unverified",
      "install_method": "unverified",
      "purpose": "Synthetic fixture for testing unverified skill skipping.",
      "license": "MIT",
      "dependencies": []
    }
  ]
}
JSON
assert_ok "install.sh safely skips unverified skill 'unverified-demo'" \
  env CREATOR_KIT_CATALOG_SKILLS="${TMP_DIR}/unverified-skills.json" \
  "${REPO_ROOT}/scripts/install.sh" --skill unverified-demo --project-dir "${TMP_DIR}/proj_custom"
assert_ok "unverified skill 'unverified-demo' was NOT installed" \
  test ! -d "${TMP_DIR}/proj_custom/.agents/skills/unverified-demo"
assert_ok "./creator-kit install safely skips unverified skill 'unverified-demo'" \
  env CREATOR_KIT_CATALOG_SKILLS="${TMP_DIR}/unverified-skills.json" \
  "${REPO_ROOT}/creator-kit" install --skill unverified-demo --project-dir "${TMP_DIR}/proj_custom"

# 10. Update managed skill
assert_ok "update.sh updates managed skill cleanly" \
  "${REPO_ROOT}/scripts/update.sh" --project-dir "${TMP_DIR}/proj_custom"

# 11. Uninstall managed skill while preserving unrelated skill in same directory
mkdir -p "${TMP_DIR}/proj_custom/.agents/skills/unrelated-user-skill"
echo "KEEP ME" > "${TMP_DIR}/proj_custom/.agents/skills/unrelated-user-skill/SKILL.md"
assert_ok "uninstall.sh removes Creator Kit-managed skill" \
  "${REPO_ROOT}/scripts/uninstall.sh" --skill creator-kit-project-documentation --project-dir "${TMP_DIR}/proj_custom"
assert_ok "managed skill directory removed" \
  test ! -d "${TMP_DIR}/proj_custom/.agents/skills/creator-kit-project-documentation"
assert_ok "unrelated user skill preserved intact after uninstall" \
  grep -q "KEEP ME" "${TMP_DIR}/proj_custom/.agents/skills/unrelated-user-skill/SKILL.md"

# 12. Security tools installer dry-run
assert_ok "tools/security/install-security-tools.sh --dry-run succeeds" \
  "${REPO_ROOT}/tools/security/install-security-tools.sh" --dry-run

# 13. README & docs relative links check + SVG XML validation
assert_ok "All relative markdown links in README.md and docs/*.md resolve to existing files" \
  python3 - "${REPO_ROOT}" <<'PY'
import pathlib, re, sys
root = pathlib.Path(sys.argv[1])
targets = [root / "README.md"] + sorted((root / "docs").glob("*.md"))
for md in targets:
    text = md.read_text(encoding="utf-8")
    for match in re.finditer(r'\[[^\]]+\]\(([^)]+)\)', text):
        raw = match.group(1)
        if raw.startswith(("http://", "https://", "#", "mailto:")):
            continue
        file_part = raw.split("#", 1)[0]
        if not file_part:
            continue
        resolved = (md.parent / file_part).resolve()
        if not resolved.exists():
            print(f"Broken link in {md.relative_to(root)}: {raw}", file=sys.stderr)
            sys.exit(1)
PY

assert_ok "All custom CreatorKit Studio SVGs (static & animated) are valid XML" \
  python3 - "${REPO_ROOT}" <<'PY'
import pathlib, sys, xml.etree.ElementTree as ET
root = pathlib.Path(sys.argv[1])
svgs = [
    "assets/brand/creatorkit-studio-mark.svg",
    "assets/brand/creatorkit-studio-symbol-black-on-white.svg",
    "assets/brand/creatorkit-studio-symbol-white-on-black.svg",
    "assets/brand/creatorkit-studio-mark-animated.svg",
    "assets/brand/creatorkit-studio-mark-animated-white.svg",
    "assets/brand/creatorkit-studio-hero-static.svg",
    "assets/brand/creatorkit-studio-hero-light.svg",
    "assets/brand/creatorkit-studio-hero-animated.svg",
    "assets/brand/creatorkit-studio-hero-animated-light.svg",
]
for rel in svgs:
    p = root / rel
    if not p.exists():
        print(f"Missing SVG: {rel}", file=sys.stderr)
        sys.exit(1)
    ET.fromstring(p.read_text(encoding="utf-8"))
PY

# 13b. Tool Plugins (merged OneApp) & Go module integrity checks
assert_ok "All 13 YAML tool plugins load cleanly via packages/core/plugins.mjs" \
  node -e "import('${REPO_ROOT}/packages/core/plugins.mjs').then(m => { const p = m.loadToolPlugins('${REPO_ROOT}/plugins'); if (p.length !== 13) process.exit(1); })"
assert_ok "./creator-kit plugin list succeeds" \
  "${REPO_ROOT}/creator-kit" plugin list
assert_ok "./creator-kit plugin info ffmpeg succeeds" \
  "${REPO_ROOT}/creator-kit" plugin info ffmpeg
assert_ok "./creator-kit plugin run git version succeeds" \
  "${REPO_ROOT}/creator-kit" plugin run git version
assert_ok "./creator-kit plugin install ffmpeg,obsidian --dry-run succeeds" \
  "${REPO_ROOT}/creator-kit" plugin install ffmpeg,obsidian --dry-run
assert_ok "./creator-kit plugin cleanup --dry-run succeeds" \
  "${REPO_ROOT}/creator-kit" plugin cleanup --dry-run
assert_ok "All Go files in cmd/, internal/, pkg/, main.go have valid package declarations" \
  python3 - "${REPO_ROOT}" <<'PY'
import pathlib, sys
root = pathlib.Path(sys.argv[1])
go_files = [root / "main.go"] + sorted(root.glob("cmd/*.go")) + sorted(root.glob("internal/*/*.go")) + sorted(root.glob("pkg/*/*.go"))
if len(go_files) < 15:
    sys.exit(1)
for f in go_files:
    txt = f.read_text(encoding="utf-8").strip()
    if not txt.startswith("package "):
        print(f"Invalid Go file (missing package): {f}", file=sys.stderr)
        sys.exit(1)
PY

# 14. Interactive ./creator-kit CLI & multi-agent support checks
assert_ok "./creator-kit --help succeeds" "${REPO_ROOT}/creator-kit" --help
assert_ok "./creator-kit verify subcommand succeeds" \
  "${REPO_ROOT}/creator-kit" verify --scope project --project-dir "${TMP_DIR}/proj1"

mkdir -p "${TMP_DIR}/proj_claude"
assert_ok "install.sh --agent claude-code installs custom skill into .claude/skills" \
  "${REPO_ROOT}/scripts/install.sh" --skill creator-kit-project-documentation --agent claude-code --project-dir "${TMP_DIR}/proj_claude"
assert_ok "Claude Code SKILL.md exists at .claude/skills/creator-kit-project-documentation/SKILL.md" \
  test -f "${TMP_DIR}/proj_claude/.claude/skills/creator-kit-project-documentation/SKILL.md"
assert_ok "verify.sh --agent claude-code passes" \
  "${REPO_ROOT}/scripts/verify.sh" --agent claude-code --project-dir "${TMP_DIR}/proj_claude"

mkdir -p "${TMP_DIR}/proj_wizard"
assert_ok "./creator-kit interactive Skills -> Project Install installs custom skill and verifies" \
  bash -c 'printf "1\n2\n%s\n1\n3\ncreator-kit-project-documentation\nI\n" "$1" | "$2/creator-kit"' _ "${TMP_DIR}/proj_wizard" "${REPO_ROOT}"
assert_ok "./creator-kit interactive install created SKILL.md" \
  test -f "${TMP_DIR}/proj_wizard/.agents/skills/creator-kit-project-documentation/SKILL.md"
assert_ok "./creator-kit --dry-run interactive Skills -> Global Install succeeds" \
  bash -c 'printf "1\n1\n1\n1\n" | "$1/creator-kit" --dry-run' _ "${REPO_ROOT}"
assert_ok "CREATOR_KIT_FORCE_BASH=1 ./creator-kit --dry-run interactive Global Install succeeds" \
  bash -c 'printf "1\n1\n1\n" | CREATOR_KIT_FORCE_BASH=1 "$1/creator-kit" --dry-run' _ "${REPO_ROOT}"

# 15. OpenCode & Codex agent compatibility + Docker Sandboxes + Catalogue validation
mkdir -p "${TMP_DIR}/proj_opencode"
assert_ok "install.sh --agent opencode installs custom skill into .opencode/skills" \
  "${REPO_ROOT}/creator-kit" install --skill creator-kit-project-documentation --agent opencode --project-dir "${TMP_DIR}/proj_opencode"
assert_ok "OpenCode SKILL.md exists at .opencode/skills/creator-kit-project-documentation/SKILL.md" \
  test -f "${TMP_DIR}/proj_opencode/.opencode/skills/creator-kit-project-documentation/SKILL.md"
assert_ok "verify.sh --agent opencode passes" \
  "${REPO_ROOT}/creator-kit" verify --agent opencode --project-dir "${TMP_DIR}/proj_opencode"

mkdir -p "${TMP_DIR}/proj_codex"
assert_ok "install.sh --agent codex installs custom skill into .agents/skills" \
  "${REPO_ROOT}/creator-kit" install --skill creator-kit-project-documentation --agent codex --project-dir "${TMP_DIR}/proj_codex"
assert_ok "verify.sh --agent codex passes" \
  "${REPO_ROOT}/creator-kit" verify --agent codex --project-dir "${TMP_DIR}/proj_codex"

assert_ok "docker-sandbox status succeeds" \
  "${REPO_ROOT}/creator-kit" docker-sandbox status
assert_ok "docker-sandbox install --dry-run succeeds" \
  "${REPO_ROOT}/creator-kit" docker-sandbox install --dry-run

cat > "${TMP_DIR}/fake-sbx" <<'SH'
#!/usr/bin/env bash
echo "sbx version 0.1.0-test"
SH
chmod +x "${TMP_DIR}/fake-sbx"
assert_ok "docker-sandbox verify passes when sbx binary is present" \
  env CREATOR_KIT_SBX_BIN="${TMP_DIR}/fake-sbx" "${REPO_ROOT}/creator-kit" docker-sandbox verify

assert_ok "Shared catalogue validator passes on all 6 catalogs (141 skills, 17 packs, 32 apps, 12 resources, 9 MCPs, rich descriptions)" \
  node -e "import('${REPO_ROOT}/packages/catalogue/index.mjs').then(m => {
    const c = m.loadCatalogue();
    if (c.applications.applications.length !== 32 || c.applications.categories.length !== 9 || c.resources.resources.length !== 12 || c.resources.categories.length !== 7 || c.mcp.servers.length !== 9 || c.skills.skills.length !== 141 || c.skills.packs.length !== 17) process.exit(1);
    for (const s of c.skills.skills) { if (!s.when_to_use || !Array.isArray(s.tags) || s.tags.length === 0) process.exit(1); }
    for (const p of c.skills.packs) { if (!p.when_to_use || !Array.isArray(p.tags) || p.tags.length === 0) process.exit(1); }
    for (const mcp of c.mcp.servers) { if (!mcp.description || !mcp.when_to_use || !Array.isArray(mcp.tags) || mcp.tags.length === 0) process.exit(1); }
    for (const t of c.tools.tools) { if (!t.description || !t.when_to_use || !Array.isArray(t.tags) || t.tags.length === 0) process.exit(1); }
  })"

cat > "${TMP_DIR}/bad-apps.json" <<'JSON'
{ "categories": ["Coding & AI"], "applications": [{ "id": "bad", "name": "Bad App", "category": "Unknown", "description": "x", "url": "not-a-url", "domain": "x", "platforms": ["macOS"], "platform_verified": false }] }
JSON
assert_fail "Shared catalogue validator rejects malformed applications catalog" \
  node -e "import('node:fs').then(async fs => { const { validateApplicationsCatalog } = await import('${REPO_ROOT}/packages/catalogue/validate.mjs'); validateApplicationsCatalog(JSON.parse(fs.readFileSync('${TMP_DIR}/bad-apps.json','utf8'))); })"

# 16. Standalone install.sh zero-clone runtime check (excludes apps/web)
assert_ok "root install.sh --dry-run succeeds" \
  "${REPO_ROOT}/install.sh" --dry-run --dir "${TMP_DIR}/ck_home" --bin-dir "${TMP_DIR}/ck_bin"
assert_ok "root install.sh installs standalone CLI runtime into isolated home" \
  "${REPO_ROOT}/install.sh" --local-source "${REPO_ROOT}" --dir "${TMP_DIR}/ck_home" --bin-dir "${TMP_DIR}/ck_bin"
assert_ok "standalone install excludes apps/web" \
  test ! -d "${TMP_DIR}/ck_home/apps"
assert_ok "standalone install includes catalog, packages, and video skills" \
  test -f "${TMP_DIR}/ck_home/catalog/skills.json" -a -f "${TMP_DIR}/ck_home/packages/catalogue/index.mjs" -a -f "${TMP_DIR}/ck_home/.agents/skills/video-orchestrator/SKILL.md" -a -f "${TMP_DIR}/ck_home/.creator-kit-meta.json" -a -f "${TMP_DIR}/ck_home/package.json"
assert_ok "upgrade / self-update --help, --dry-run, and update --self --dry-run succeed" \
  bash -c '"$1/creator-kit" upgrade --help >/dev/null && "$1/creator-kit" upgrade --dry-run >/dev/null && "$1/creator-kit" update --self --dry-run >/dev/null && CREATOR_KIT_SELF_ROOT="$2" "$1/creator-kit" self-update --dry-run >/dev/null' _ "${REPO_ROOT}" "${TMP_DIR}/ck_home"

# Isolated git-clone self-update check (verifies --check and git pull --ff-only without network)
git init --bare -q "${TMP_DIR}/ck_remote.git"
git -C "${TMP_DIR}" clone -q "${TMP_DIR}/ck_remote.git" ck_seed
git -C "${TMP_DIR}/ck_seed" config user.email "test@example.com"
git -C "${TMP_DIR}/ck_seed" config user.name "Test"
echo '{"name":"creator-kit","version":"3.0.0"}' > "${TMP_DIR}/ck_seed/package.json"
git -C "${TMP_DIR}/ck_seed" add package.json
git -C "${TMP_DIR}/ck_seed" commit -q -m "initial"
git -C "${TMP_DIR}/ck_seed" branch -M main
git -C "${TMP_DIR}/ck_seed" push -q -u origin main
git -C "${TMP_DIR}" clone -q "${TMP_DIR}/ck_remote.git" ck_local_clone
echo "v2" > "${TMP_DIR}/ck_seed/CHANGELOG.md"
git -C "${TMP_DIR}/ck_seed" add CHANGELOG.md
git -C "${TMP_DIR}/ck_seed" commit -q -m "upstream update"
git -C "${TMP_DIR}/ck_seed" push -q origin main
assert_ok "creator-kit upgrade --check detects remote update on git clone" \
  bash -c 'CREATOR_KIT_SELF_ROOT="$2" "$1/creator-kit" upgrade --check | grep -q "Update available"' _ "${REPO_ROOT}" "${TMP_DIR}/ck_local_clone"
assert_ok "creator-kit upgrade pulls fast-forward update on git clone" \
  bash -c 'CREATOR_KIT_SELF_ROOT="$2" "$1/creator-kit" upgrade >/dev/null && test -f "$2/CHANGELOG.md"' _ "${REPO_ROOT}" "${TMP_DIR}/ck_local_clone"
mkdir -p "${TMP_DIR}/external_user_project"
assert_ok "standalone creator-kit shim installs custom skill into separate user project" \
  bash -c 'cd "$1" && "$2/creator-kit" install --skill creator-kit-project-documentation --agent antigravity --scope project' _ "${TMP_DIR}/external_user_project" "${TMP_DIR}/ck_bin"
assert_ok "external user project received SKILL.md" \
  test -f "${TMP_DIR}/external_user_project/.agents/skills/creator-kit-project-documentation/SKILL.md"

# 17. Curated 10 new packs, removed obsolete skills, --pack, repair, and mcp install checks
assert_ok "catalog includes all 10 requested packs, video-* skills, Blender 3D skills, and removes obsolete skills" \
  node -e "import('${REPO_ROOT}/packages/catalogue/index.mjs').then(m => {
    const c = m.loadCatalogue();
    const ids = new Set(c.skills.skills.map(s => s.id));
    for (const req of ['brainstorming', 'writing-plans', 'test-driven-development', 'systematic-debugging', 'docx', 'xlsx', 'pptx', 'pdf', 'skill-creator', 'ui-ux-pro-max', 'design-taste-frontend', 'taste-copywriting', 'caveman', 'caveman-compress', 'archify', 'archify-pr', 'last30days', 'humanizer', 'hallmark', 'copywriting', 'cro', 'seo-audit', 'video-orchestrator', 'procedural-blender-animation']) {
      if (!ids.has(req)) process.exit(1);
    }
    for (const removed of ['impeccable', 'gpt-3d-skill', 'scroll-product-showcase']) {
      if (ids.has(removed)) process.exit(1);
    }
    const bmcp = c.mcp.servers.find(s => s.id === 'blender-mcp');
    if (!bmcp || bmcp.repository !== 'https://projects.blender.org/lab/blender_mcp') process.exit(1);
    const amcp = c.mcp.servers.find(s => s.id === 'awwwards-mcp');
    if (!amcp || amcp.repository !== 'https://github.com/INSANE0777/Awwwards-mcp' || !amcp.mcp_config?.awwwards) process.exit(1);
  })"
assert_ok "./creator-kit install --pack superpowers --dry-run succeeds" \
  "${REPO_ROOT}/creator-kit" install --pack superpowers --dry-run --project-dir "${TMP_DIR}/proj_pack_dry"
assert_ok "./creator-kit install --pack marketingskills --dry-run succeeds" \
  "${REPO_ROOT}/creator-kit" install --pack marketingskills --dry-run --project-dir "${TMP_DIR}/proj_pack_dry"
assert_ok "./scripts/install.sh --pack documentation --project-dir succeeds" \
  "${REPO_ROOT}/scripts/install.sh" --pack documentation --project-dir "${TMP_DIR}/proj_pack_doc"
assert_ok "mcp list and mcp install (blender-mcp, awwwards-mcp, coding MCPs) succeed" \
  bash -c '
    "$1/creator-kit" mcp list &&
    "$1/creator-kit" mcp install blender-mcp --scope project --project-dir "$2" &&
    "$1/creator-kit" mcp install awwwards-mcp --scope project --project-dir "$2" &&
    "$1/creator-kit" mcp install filesystem-mcp --scope project --project-dir "$2" &&
    "$1/creator-kit" mcp install git-mcp --scope project --project-dir "$2" &&
    "$1/creator-kit" mcp install github-mcp --scope project --project-dir "$2" &&
    "$1/creator-kit" mcp install context7-mcp --scope project --project-dir "$2" &&
    "$1/creator-kit" mcp install playwright-mcp --scope project --project-dir "$2" &&
    "$1/creator-kit" mcp install sequential-thinking-mcp --scope project --project-dir "$2" &&
    grep -q "\"blender\"" "$2/.agents/mcp_config.json" &&
    grep -q "\"awwwards\"" "$2/.agents/mcp_config.json" &&
    grep -q "\"filesystem\"" "$2/.agents/mcp_config.json" &&
    grep -q "\"git\"" "$2/.agents/mcp_config.json" &&
    grep -q "\"github\"" "$2/.agents/mcp_config.json" &&
    grep -q "\"context7\"" "$2/.agents/mcp_config.json" &&
    grep -q "\"playwright\"" "$2/.agents/mcp_config.json" &&
    grep -q "\"sequential-thinking\"" "$2/.agents/mcp_config.json" &&
    grep -q "proj_pack_doc" "$2/.agents/mcp_config.json"
  ' _ "${REPO_ROOT}" "${TMP_DIR}/proj_pack_doc"
assert_fail "filesystem-mcp rejects scoping to HOME directory" \
  "${REPO_ROOT}/creator-kit" mcp install filesystem-mcp --scope project --project-dir "${HOME}"
assert_ok "commandExistsFast and TUI navigation (including 7:Apps and 8:Resources) render cleanly without errors" \
  bash -c 'printf "1j2j4j5j6j7j\r8j\rq" | CREATOR_KIT_SKIP_SETUP=1 "$1/creator-kit" tui --dry-run >/dev/null && node -e "import(\"$1/packages/core/index.mjs\").then(m => { if (!m.commandExistsFast(\"node\") || m.commandExistsFast(\"definitely-nonexistent-bin-xyz\")) process.exit(1); })"' _ "${REPO_ROOT}"
assert_ok "repair un-nests double-nested skill and prunes stale manifest entry" \
  bash -c '
    mkdir -p "$2/.agents/skills/creator-kit-project-documentation/creator-kit-project-documentation"
    cp "$1/skills/documentation/creator-kit-project-documentation/SKILL.md" "$2/.agents/skills/creator-kit-project-documentation/creator-kit-project-documentation/SKILL.md"
    cat > "$2/.agents/skills/.creator-kit-manifest.json" <<JSON
{"schema_version":"1.0.0","managed_by":"creator-kit","installed_skills":{"creator-kit-project-documentation":{"source":"local://","install_method":"local-copy","scope":"project","agent":"antigravity"},"stale-removed-skill":{"source":"old","install_method":"local-copy","scope":"project","agent":"antigravity"}}}
JSON
    "$1/creator-kit" repair --scope project --project-dir "$2"
    test -f "$2/.agents/skills/creator-kit-project-documentation/SKILL.md"
    ! grep -q "stale-removed-skill" "$2/.agents/skills/.creator-kit-manifest.json"
  ' _ "${REPO_ROOT}" "${TMP_DIR}/proj_repair"

# Isolated offline git-clone fixture test (verifies .git strip, SKILL.md router generation, verify, update, uninstall)
mkdir -p "${TMP_DIR}/git_skill_fixture/skills" "${TMP_DIR}/git_skill_fixture/templates"
echo "# Sub Skill" > "${TMP_DIR}/git_skill_fixture/skills/modeling.md"
echo "# Template" > "${TMP_DIR}/git_skill_fixture/templates/viewer.md"
cat > "${TMP_DIR}/git_skill_fixture/skills/router_entry.md" <<'MD'
# Router Entry
Use [modeling](modeling.md) and [viewer](../templates/viewer.md).
MD
git -C "${TMP_DIR}/git_skill_fixture" init -q
git -C "${TMP_DIR}/git_skill_fixture" config user.email "test@example.com"
git -C "${TMP_DIR}/git_skill_fixture" config user.name "Test"
git -C "${TMP_DIR}/git_skill_fixture" add .
git -C "${TMP_DIR}/git_skill_fixture" commit -q -m "fixture"
cat > "${TMP_DIR}/git-clone-skills.json" <<JSON
{
  "schema_version": "1.0.0",
  "skills": [
    {
      "id": "demo-git-skill",
      "name": "Demo Git Skill",
      "category": "animation",
      "status": "verified",
      "repository": "file://${TMP_DIR}/git_skill_fixture",
      "upstream_skill_slug": "router_entry",
      "skill_md_path": "skills/router_entry.md",
      "install_method": "git-clone",
      "install_command_project": "git clone --depth 1 file://${TMP_DIR}/git_skill_fixture .agents/skills/demo-git-skill",
      "install_command_global": "git clone --depth 1 file://${TMP_DIR}/git_skill_fixture ~/.gemini/config/skills/demo-git-skill",
      "purpose": "Synthetic fixture for testing git-clone skill wrapping.",
      "license": "MIT",
      "dependencies": ["git"]
    }
  ]
}
JSON
mkdir -p "${TMP_DIR}/proj_git_skill"
assert_ok "./creator-kit install installs git-clone skill cleanly" \
  env CREATOR_KIT_CATALOG_SKILLS="${TMP_DIR}/git-clone-skills.json" \
  "${REPO_ROOT}/creator-kit" install --skill demo-git-skill --project-dir "${TMP_DIR}/proj_git_skill"
assert_ok "git-clone skill stripped .git directory" \
  test ! -d "${TMP_DIR}/proj_git_skill/.agents/skills/demo-git-skill/.git"
assert_ok "git-clone skill generated root SKILL.md with frontmatter and rewritten links" \
  bash -c 'grep -q "^name: demo-git-skill" "$1" && grep -q "skills/modeling.md" "$1" && grep -q "templates/viewer.md" "$1"' _ "${TMP_DIR}/proj_git_skill/.agents/skills/demo-git-skill/SKILL.md"
assert_ok "./creator-kit verify passes on installed git-clone skill" \
  "${REPO_ROOT}/creator-kit" verify --project-dir "${TMP_DIR}/proj_git_skill"
assert_ok "install.sh installs git-clone skill cleanly (--force)" \
  env CREATOR_KIT_CATALOG_SKILLS="${TMP_DIR}/git-clone-skills.json" \
  "${REPO_ROOT}/scripts/install.sh" --skill demo-git-skill --force --project-dir "${TMP_DIR}/proj_git_skill"
assert_ok "./creator-kit uninstall removes git-clone skill cleanly" \
  "${REPO_ROOT}/creator-kit" uninstall --skill demo-git-skill --project-dir "${TMP_DIR}/proj_git_skill"

# 18. Autopilot auto-discovery skills, prefs, catalog, recommend, and TUI First-Time Setup Wizard
mkdir -p "${TMP_DIR}/proj_autopilot"
assert_ok "./creator-kit install --pack autopilot installs both autopilot skills" \
  "${REPO_ROOT}/creator-kit" install --pack autopilot --project-dir "${TMP_DIR}/proj_autopilot"
assert_ok "creator-kit-autopilot and creator-kit-stack-advisor SKILL.md files exist" \
  test -f "${TMP_DIR}/proj_autopilot/.agents/skills/creator-kit-autopilot/SKILL.md" -a -f "${TMP_DIR}/proj_autopilot/.agents/skills/creator-kit-stack-advisor/SKILL.md"
assert_ok "./creator-kit verify passes on autopilot pack" \
  "${REPO_ROOT}/creator-kit" verify --project-dir "${TMP_DIR}/proj_autopilot"

export CREATOR_KIT_PREFS_FILE="${TMP_DIR}/isolated_prefs.json"
assert_ok "./creator-kit prefs --json defaults to antigravity + global" \
  bash -c '"$1/creator-kit" prefs --json | node -e "const d = JSON.parse(require(\"fs\").readFileSync(0,\"utf8\")); if (d.preferences.default_agent !== \"antigravity\" || d.preferences.default_scope !== \"global\" || d.preferences.first_run_completed !== false) process.exit(1);"' _ "${REPO_ROOT}"
assert_ok "./creator-kit prefs set updates saved preferences cleanly" \
  bash -c '"$1/creator-kit" prefs set --agent codex --scope project --project-dir "$2" && "$1/creator-kit" prefs --json | node -e "const d = JSON.parse(require(\"fs\").readFileSync(0,\"utf8\")); if (d.preferences.default_agent !== \"codex\" || d.preferences.default_scope !== \"project\" || !d.preferences.first_run_completed) process.exit(1);"' _ "${REPO_ROOT}" "${TMP_DIR}/proj_autopilot"
assert_ok "./creator-kit prefs reset clears saved preferences" \
  "${REPO_ROOT}/creator-kit" prefs reset

assert_ok "./creator-kit catalog --query frontend --json returns matching skills & MCPs" \
  bash -c '"$1/creator-kit" catalog --query frontend --json | node -e "const d = JSON.parse(require(\"fs\").readFileSync(0,\"utf8\")); if (!d.skills.some(s => s.id === \"ui-ux-pro-max\") || !d.mcps.some(m => m.id === \"chrome-devtools-mcp\")) process.exit(1);"' _ "${REPO_ROOT}"

mkdir -p "${TMP_DIR}/proj_nextjs"
cat > "${TMP_DIR}/proj_nextjs/package.json" <<'JSON'
{"name":"demo-web","dependencies":{"next":"15.0.0","react":"19.0.0","tailwindcss":"4.0.0"}}
JSON
assert_ok "./creator-kit recommend detects Next.js/React/Tailwind project signals" \
  bash -c '"$1/creator-kit" recommend --project-dir "$2" --query "landing page" --scope project --json | node -e "const d = JSON.parse(require(\"fs\").readFileSync(0,\"utf8\")); if (!d.project.signals.includes(\"frontend\") || !d.project.signals.includes(\"nextjs\") || !d.recommendedPacks.some(p => p.id === \"ui-ux-pro-max\")) process.exit(1);"' _ "${REPO_ROOT}" "${TMP_DIR}/proj_nextjs"

mkdir -p "${TMP_DIR}/proj_video_detect"
touch "${TMP_DIR}/proj_video_detect/scene.blend" "${TMP_DIR}/proj_video_detect/storyboard.md"
assert_ok "./creator-kit recommend auto-detects video & 3D skills and blender-mcp" \
  bash -c '"$1/creator-kit" recommend --project-dir "$2" --query "youtube explainer video" --scope project --json | node -e "const d = JSON.parse(require(\"fs\").readFileSync(0,\"utf8\")); if (!d.project.signals.includes(\"video\") || !d.project.signals.includes(\"blender\") || !d.recommendedPacks.some(p => p.id === \"video-pipeline\") || !d.recommendedMcps.some(m => m.id === \"blender-mcp\")) process.exit(1);"' _ "${REPO_ROOT}" "${TMP_DIR}/proj_video_detect"

mkdir -p "${TMP_DIR}/proj_docs_auto"
assert_ok "./creator-kit recommend --install auto-installs missing local recommended skills and updates executionPlan" \
  bash -c '
    "$1/creator-kit" recommend --project-dir "$2" --query "creator-kit-project-documentation creator-kit-autopilot" --scope project --install >/dev/null
    test -f "$2/.agents/skills/creator-kit-project-documentation/SKILL.md"
    test -f "$2/.agents/skills/creator-kit-autopilot/SKILL.md"
    "$1/creator-kit" recommend --project-dir "$2" --query "creator-kit-project-documentation creator-kit-autopilot" --scope project --json | node -e "
      const d = JSON.parse(require(\"fs\").readFileSync(0, \"utf8\"));
      if (!d.alreadyInstalledIds.includes(\"creator-kit-autopilot\") || !d.alreadyInstalledIds.includes(\"creator-kit-project-documentation\")) process.exit(1);
      if (d.missingSkillIds.includes(\"creator-kit-autopilot\") || d.missingSkillIds.includes(\"creator-kit-project-documentation\")) process.exit(1);
      if (!d.executionPlan || !Array.isArray(d.executionPlan.steps) || !d.executionPlan.steps.some(s => s.skillId === \"creator-kit-autopilot\" && s.status === \"installed\" && s.skillMdPath.endsWith(\"SKILL.md\"))) process.exit(1);
    "
  ' _ "${REPO_ROOT}" "${TMP_DIR}/proj_docs_auto"

export ANTIGRAVITY_GLOBAL_SKILLS_DIR="${TMP_DIR}/tui_first_run_global"
assert_ok "TUI First-Time Setup Wizard prompts for scope (Global default), agent, and installs autopilot skills" \
  bash -c '
    printf "1\n1\n1\nq" | "$1/creator-kit" tui >/dev/null
    test -f "$CREATOR_KIT_PREFS_FILE"
    test -f "$ANTIGRAVITY_GLOBAL_SKILLS_DIR/creator-kit-autopilot/SKILL.md"
    test -f "$ANTIGRAVITY_GLOBAL_SKILLS_DIR/creator-kit-stack-advisor/SKILL.md"
    node -e "const p = JSON.parse(require(\"fs\").readFileSync(process.env.CREATOR_KIT_PREFS_FILE,\"utf8\")); if (!p.first_run_completed || p.default_agent !== \"antigravity\" || p.default_scope !== \"global\" || !p.auto_discovery_installed) process.exit(1);"
  ' _ "${REPO_ROOT}"
assert_ok "TUI skips first-time setup on subsequent launch once preferences are saved" \
  bash -c 'printf "q" | "$1/creator-kit" tui --dry-run >/dev/null' _ "${REPO_ROOT}"

echo ""
echo "=== Test Summary: PASS=${PASS}, FAIL=${FAIL} ==="
if [ "${FAIL}" -gt 0 ]; then
  exit 1
fi
