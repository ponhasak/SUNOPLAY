@echo off
rem ============================================================
rem  SUNOPLAY - get the latest version from GitHub
rem  https://github.com/ponhasak/SUNOPLAY
rem
rem  Put this file NEXT TO your SUNOPLAY folder, for example in
rem      D:\My Project\Next Js\
rem  and double-click it. It will:
rem   - update SUNOPLAY if it is already connected to GitHub, or
rem   - keep your old folder as SUNOPLAY-old-<date> and download a fresh copy,
rem     bringing over any songs, .env.local and play data from the old one
rem   - install packages (npm install)
rem  Close VS Code and stop "npm run dev" for SUNOPLAY before running.
rem ============================================================
setlocal
cd /d "%~dp0"
set "REPO=https://github.com/ponhasak/SUNOPLAY.git"
set "DIR=SUNOPLAY"

where git >nul 2>nul || (echo Git is not installed. Get it from https://git-scm.com/download/win & goto :fail)
where npm >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org & goto :fail)

if not exist "%DIR%" goto :clone
if not exist "%DIR%\.git" goto :fresh

rem --- folder already uses git: try a normal update ---
echo Updating %DIR% from GitHub...
pushd "%DIR%"
git remote get-url origin >nul 2>nul && git remote set-url origin %REPO% || git remote add origin %REPO%
git fetch origin main
if errorlevel 1 (popd & echo Could not reach GitHub. Check your internet connection. & goto :fail)
git merge-base HEAD origin/main >nul 2>nul
if errorlevel 1 (popd & echo This folder's git history doesn't match GitHub. Making a fresh copy instead. & goto :fresh)
git pull --rebase --autostash origin main
if errorlevel 1 (popd & echo Could not combine your changes with GitHub's. Run "git rebase --abort" in %DIR% and ask for help. & goto :fail)
popd
goto :install

:fresh
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmm"') do set "STAMP=%%i"
set "OLD=%DIR%-old-%STAMP%"
echo Keeping your current folder as %OLD% ...
ren "%DIR%" "%OLD%"
if errorlevel 1 (echo Could not rename %DIR%. Close VS Code, File Explorer windows and "npm run dev" using it, then try again. & goto :fail)

:clone
echo Downloading SUNOPLAY from GitHub...
git clone %REPO% "%DIR%"
if errorlevel 1 (echo Download failed. Check your internet connection. & goto :fail)

if defined OLD (
  echo Bringing over songs, settings and play data from %OLD% ...
  rem only files that don't exist in the new copy, nothing is overwritten
  if exist "%OLD%\music" robocopy "%OLD%\music" "%DIR%\music" /E /XC /XN /XO /NFL /NDL /NJH /NJS /NP >nul
  if exist "%OLD%\data" robocopy "%OLD%\data" "%DIR%\data" /E /XC /XN /XO /NFL /NDL /NJH /NJS /NP >nul
  if exist "%OLD%\.env.local" if not exist "%DIR%\.env.local" copy /y "%OLD%\.env.local" "%DIR%\.env.local" >nul
)

:install
echo Installing packages (this can take a minute)...
pushd "%DIR%"
call npm install
if errorlevel 1 (popd & echo npm install failed. & goto :fail)
popd

echo.
echo ============================================================
echo  Done! SUNOPLAY is up to date in:
echo     %CD%\%DIR%
if defined OLD echo  Your previous copy is in %CD%\%OLD% (delete it when you're happy).
echo  To start it: open %DIR% in a terminal and run  npm run dev
echo ============================================================
pause
exit /b 0

:fail
echo.
pause
exit /b 1
