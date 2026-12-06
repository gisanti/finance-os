@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ================================================
echo          FINANCE OS - Instalacao de teste
echo ================================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale Node.js 22 LTS em https://nodejs.org/.
  pause
  exit /b 1
)
echo Instalando dependencias. Python nao e necessario nesta versao...
call npm install
if errorlevel 1 (
  echo Falha ao instalar dependencias.
  pause
  exit /b 1
)
echo Abrindo FINANCE OS...
call npm start
pause
