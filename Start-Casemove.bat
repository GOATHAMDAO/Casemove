@echo off
setlocal
title Casemove
cd /d "%~dp0"

if not exist "node_modules\electron\dist\electron.exe" (
  echo [ERROR] Casemove is not installed yet. Run Install-Casemove.bat first.
  pause
  exit /b 1
)

rem Use the private copy of Node.js if Install-Casemove.bat has made one.
if exist "C:\Program Files\nodejs\npm.cmd" set "PATH=C:\Program Files\nodejs;%PATH%"
if exist "%~dp0.tools\node\npm.cmd" set "PATH=%~dp0.tools\node;%PATH%"

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found. Run Install-Casemove.bat first.
  pause
  exit /b 1
)

echo Casemove is starting. The first start can take 1-3 minutes.
echo Keep this window open while you use Casemove.
echo.
call npm run start
if errorlevel 1 (
  echo.
  echo Casemove closed with an error. Send a screenshot of this window.
  pause
  exit /b 1
)
endlocal
