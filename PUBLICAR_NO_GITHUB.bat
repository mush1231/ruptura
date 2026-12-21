@echo off
setlocal
cd /d "%~dp0"

echo ========================================
echo          PUBLICAR FRATURA NO GITHUB
echo ========================================
echo.

where git >nul 2>nul
if errorlevel 1 (
    echo ERRO: Git nao encontrado.
    echo Instale o Git for Windows: https://git-scm.com/download/win
    pause
    exit /b 1
)

set /p REPO_URL=Cole a URL HTTPS do repositorio vazio (ex.: https://github.com/usuario/fratura.git): 
if "%REPO_URL%"=="" (
    echo ERRO: URL nao informada.
    pause
    exit /b 1
)

if not exist ".git" (
    git init
    if errorlevel 1 goto :error
)

git add -A
if errorlevel 1 goto :error

git diff --cached --quiet
if errorlevel 1 (
    git commit -m "Initial commit: FRATURA"
    if errorlevel 1 goto :error
) else (
    echo Nenhuma alteracao nova para commit.
)

git branch -M main
if errorlevel 1 goto :error

git remote get-url origin >nul 2>nul
if errorlevel 1 (
    git remote add origin "%REPO_URL%"
) else (
    git remote set-url origin "%REPO_URL%"
)
if errorlevel 1 goto :error

git push -u origin main
if errorlevel 1 goto :error

echo.
echo Publicacao concluida.
pause
exit /b 0

:error
echo.
echo Ocorreu um erro. Confira a mensagem do Git acima.
pause
exit /b 1
