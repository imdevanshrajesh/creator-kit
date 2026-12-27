@echo off
setlocal
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is required to run Creator Kit CLI on Windows. Install Node.js ^>= 20 from https://nodejs.org/ and retry.
  exit /b 1
)
node "%~dp0scripts\creator_stack.mjs" %*
exit /b %ERRORLEVEL%
