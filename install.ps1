#!/usr/bin/env pwsh
# CreatorKit Studio CLI & TUI Standalone Installer (Windows PowerShell)
# Installs the CreatorKit Studio TUI, CLI, video pipeline scripts, tool plugins, shared packages, catalogs, and custom skills.
#
# Quick install:
#   irm https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.ps1 | iex

$ErrorActionPreference = "Stop"

$RepoSlug = if ($env:CREATOR_KIT_REPO_SLUG) { $env:CREATOR_KIT_REPO_SLUG } else { "imdevanshrajesh/creator-kit" }
$Ref = if ($env:CREATOR_KIT_REF) { $env:CREATOR_KIT_REF } else { "main" }
$InstallDir = if ($env:CREATOR_KIT_HOME) { $env:CREATOR_KIT_HOME } else { Join-Path $env:USERPROFILE ".creator-kit" }
$BinDir = Join-Path $InstallDir "bin-shims"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Warning "Node.js was not found. Install Node.js >= 20 from https://nodejs.org/ before running creator-kit."
}

$TmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("creator-kit-install-" + [System.Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $TmpDir | Out-Null

try {
  $ZipUrl = "https://github.com/$RepoSlug/archive/refs/heads/$Ref.zip"
  $ZipPath = Join-Path $TmpDir "creator-kit.zip"
  $ExtractPath = Join-Path $TmpDir "extracted"

  Write-Host "[INFO]  Downloading Creator Kit CLI & TUI ($RepoSlug@$Ref)..."
  Invoke-WebRequest -Uri $ZipUrl -OutFile $ZipPath
  Expand-Archive -Path $ZipPath -DestinationPath $ExtractPath -Force

  $RootFolder = Get-ChildItem -Path $ExtractPath -Directory | Select-Object -First 1
  if (-not $RootFolder) {
    throw "Failed to locate extracted Creator Kit directory."
  }

  if (Test-Path $InstallDir) {
    Remove-Item -Path $InstallDir -Recurse -Force
  }
  New-Item -ItemType Directory -Path $InstallDir | Out-Null

  $IncludeItems = @("creator-kit", "creator-kit.cmd", "creator-kit.ps1", "package.json", "LICENSE", "THIRD_PARTY_NOTICES.md", "assets", "catalog", "docs", "mcp", "packages", "plugins", "scripts", "skills", "templates", "workflows")
  foreach ($Item in $IncludeItems) {
    $Src = Join-Path $RootFolder.FullName $Item
    if (Test-Path $Src) {
      Copy-Item -Path $Src -Destination (Join-Path $InstallDir $Item) -Recurse -Force
    }
  }
  $MetaObj = @{
    repo = $RepoSlug
    ref = $Ref
    commit = "archive"
    updated_at = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
  } | ConvertTo-Json
  Set-Content -Path (Join-Path $InstallDir ".creator-kit-meta.json") -Value $MetaObj -Encoding UTF8
  $AgentSkillsSrc = Join-Path $RootFolder.FullName ".agents\skills"
  if (Test-Path $AgentSkillsSrc) {
    $AgentDest = Join-Path $InstallDir ".agents"
    New-Item -ItemType Directory -Path $AgentDest -Force | Out-Null
    Copy-Item -Path $AgentSkillsSrc -Destination (Join-Path $AgentDest "skills") -Recurse -Force
  }

  New-Item -ItemType Directory -Path $BinDir -Force | Out-Null
  $ShimCmd = @"
@echo off
call "$InstallDir\creator-kit.cmd" %*
"@
  Set-Content -Path (Join-Path $BinDir "creator-kit.cmd") -Value $ShimCmd -Encoding Ascii

  $ShimPs1 = @"
& "$InstallDir\creator-kit.ps1" @args
exit `$LASTEXITCODE
"@
  Set-Content -Path (Join-Path $BinDir "creator-kit.ps1") -Value $ShimPs1 -Encoding UTF8

  $UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
  if (-not $UserPath) { $UserPath = "" }
  if ($UserPath -notlike "*$BinDir*") {
    $NewPath = if ($UserPath.TrimEnd(";")) { "$($UserPath.TrimEnd(';'));$BinDir" } else { $BinDir }
    [Environment]::SetEnvironmentVariable("Path", $NewPath, "User")
    $env:Path = "$env:Path;$BinDir"
    Write-Host "[OK]    Added $BinDir to User PATH (restart terminal if command is not found)."
  }

  Write-Host "[OK]    Installed CreatorKit Studio CLI & TUI runtime -> $InstallDir"
  Write-Host ""
  Write-Host "Ready! Run from any directory to launch first-time setup & the interactive TUI:"
  Write-Host "  creator-kit"
  Write-Host "  creator-kit install --pack autopilot --agent antigravity --scope global"
}
finally {
  if (Test-Path $TmpDir) {
    Remove-Item -Path $TmpDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
