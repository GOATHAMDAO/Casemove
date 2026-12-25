@echo off
setlocal
title Casemove - installation
cd /d "%~dp0"

if not exist "package.json" (
  echo [ERROR] Extract the whole ZIP archive first, then run this file from the extracted folder.
  pause
  exit /b 1
)

echo ============================================
echo  Casemove installation
echo  Do not close this window until it says DONE.
echo ============================================
echo.

set "MISSING="
for %%f in (package-lock.json forge.config.ts webpack.main.config.ts src\main\main.ts) do if not exist "%%f" set "MISSING=1"
if defined MISSING (
  echo [ERROR] This folder does not contain the whole program.
  echo Download the full ZIP from https://github.com/GOATHAMDAO/Casemove
  echo using Code - Download ZIP, extract it and run this file from there.
  pause
  exit /b 1
)

rem ---- Step 1: Node.js ----
rem Versions 20 to 24 work. Otherwise a private copy is placed in this folder,
rem so nothing is installed into Windows and no administrator rights are needed.
if exist "C:\Program Files\nodejs\node.exe" set "PATH=C:\Program Files\nodejs;%PATH%"
if exist "%~dp0.tools\node\node.exe" set "PATH=%~dp0.tools\node;%PATH%"

set "NODE_MAJOR="
for /f "tokens=1 delims=." %%v in ('node -v 2^>nul') do set "NODE_MAJOR=%%v"
set "NODE_OK="
for %%v in (v20 v21 v22 v23 v24) do if "%NODE_MAJOR%"=="%%v" set "NODE_OK=1"

if defined NODE_OK echo [1/3] Node.js is ready.
if not defined NODE_OK echo [1/3] Downloading Node.js from nodejs.org...
if not defined NODE_OK powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\get-node.ps1"
if not defined NODE_OK if not exist "%~dp0.tools\node\node.exe" (
  echo.
  echo [ERROR] Node.js was not downloaded. Check the internet connection and run this file again.
  pause
  exit /b 1
)
if not defined NODE_OK set "PATH=%~dp0.tools\node;%PATH%"

rem ---- Step 2: components ----
set "READY="
if exist "node_modules\.bin\electron-forge.cmd" if exist "node_modules\electron\dist\electron.exe" set "READY=1"

if defined READY echo [2/3] Components are already installed.
if not defined READY echo [2/3] Downloading components. This takes several minutes, a lot of text is normal...
if not defined READY call npm ci --no-audit --no-fund
if not exist "node_modules\electron\dist\electron.exe" (
  echo.
  echo The first try did not work. Trying another way...
  call npm install --no-audit --no-fund
)
if not exist "node_modules\electron\dist\electron.exe" (
  echo.
  echo [ERROR] The components were not installed. Check the internet connection and run this file again.
  echo If it does not help, send a screenshot of this window.
  pause
  exit /b 1
)

echo.
echo [3/3] DONE. Casemove is installed.
echo Now close this window and open Start-Casemove.bat
echo.
pause
endlocal
