#!/usr/bin/env pwsh
$ErrorActionPreference = "Stop"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Error "[ERROR] Node.js is required to run Creator Kit CLI on Windows. Install Node.js >= 20 from https://nodejs.org/ and retry."
  exit 1
}

& node (Join-Path $PSScriptRoot "scripts\creator_stack.mjs") @args
exit $LASTEXITCODE
