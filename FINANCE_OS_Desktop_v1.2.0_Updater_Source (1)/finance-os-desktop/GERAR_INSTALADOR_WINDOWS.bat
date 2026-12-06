@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale Node.js 22 LTS em https://nodejs.org/.
  pause
  exit /b 1
)
echo Instalando dependencias do FINANCE OS...
echo Python e Visual Studio Build Tools NAO sao necessarios nesta versao.
call npm install
if errorlevel 1 goto erro
call npm run dist
if errorlevel 1 goto erro
echo.
echo CONCLUIDO! O instalador estara na pasta dist.
start "" "%~dp0dist"
pause
exit /b 0
:erro
echo Ocorreu um erro durante a compilacao. Confira a mensagem acima.
pause
exit /b 1
