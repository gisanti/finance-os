@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale Node.js 22 LTS em https://nodejs.org/.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo NPM nao encontrado. Reinstale o Node.js 22 LTS.
  pause
  exit /b 1
)

echo.
echo ==========================================
echo   FINANCE OS - GERAR INSTALADOR LOCAL
echo ==========================================
echo.
echo Instalando dependencias...
call npm install
if errorlevel 1 goto erro

echo.
echo Gerando instalador Windows sem publicar no GitHub...
call npm run dist
if errorlevel 1 goto erro

echo.
echo ==========================================
echo CONCLUIDO! Instalador criado na pasta dist.
echo ==========================================
if exist "%~dp0dist" start "" "%~dp0dist"
pause
exit /b 0

:erro
echo.
echo Ocorreu um erro durante a compilacao. Confira a mensagem acima.
pause
exit /b 1
