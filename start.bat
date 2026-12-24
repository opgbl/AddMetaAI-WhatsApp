@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul

if not defined APP_LANG for /f "tokens=1,3" %%k in ('reg query "HKCU\Control Panel\International" /v LocaleName 2^>nul') do if "%%k"=="LocaleName" set APP_LANG=%%l
set "NO_NODE=Node.js 22 or newer is missing. Download it from https://nodejs.org and install it."
set "OLD_NODE=Node.js 22 or newer is required."
set "INSTALLING=Installing dependencies..."
set "INSTALL_FAILED=Could not install the dependencies."
if /i "%APP_LANG:~0,2%"=="es" (
  set "NO_NODE=Falta Node.js 22 o mas nuevo. Descargalo de https://nodejs.org e instalalo."
  set "OLD_NODE=Se necesita Node.js 22 o mas nuevo."
  set "INSTALLING=Instalando dependencias..."
  set "INSTALL_FAILED=No se pudieron instalar las dependencias."
)

where node >nul 2>nul
if errorlevel 1 (
  echo %NO_NODE%
  goto :fin
)

for /f %%v in ('node -p "process.versions.node.split('.')[0]"') do set NODE_MAJOR=%%v
if %NODE_MAJOR% LSS 22 (
  echo %OLD_NODE%
  goto :fin
)

set MISSING=
for /f "delims=" %%d in ('node lib\deps.js') do set MISSING=%%d
if defined MISSING (
  echo %INSTALLING%
  call npm install --omit=dev --no-audit --no-fund
  if errorlevel 1 (
    echo %INSTALL_FAILED%
    goto :fin
  )
)

node index.js

:fin
pause
endlocal
