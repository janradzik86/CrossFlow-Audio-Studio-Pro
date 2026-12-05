@echo off
title CrossFlow Audio Studio Pro — Windows 11 Launcher
cd /d "%~dp0crossflow-studio"
if not exist node_modules (
  echo Instalowanie zaleznosci...
  npm install --no-audit --no-fund
)
start "" http://localhost:3000
node server/index.js
pause
