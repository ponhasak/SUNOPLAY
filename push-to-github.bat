@echo off
rem ============================================================
rem  SUNOPLAY - push this folder to GitHub
rem  https://github.com/ponhasak/SUNOPLAY
rem  Double-click to run. Vercel deploys automatically after a push.
rem ============================================================
setlocal
cd /d "%~dp0"
set "REPO=https://github.com/ponhasak/SUNOPLAY.git"

where git >nul 2>nul
if errorlevel 1 (
  echo Git is not installed. Download it from https://git-scm.com/download/win
  goto :fail
)

rem --- remove old files that SUNOPLAY no longer uses ---
for %%F in ("lib\admin.js" "components\CreatePlaylist.js" "components\Modal.js" "components\Explore.js" "app\skin-pink.css" "app\skin-classic.css") do (
  if exist %%F del /q %%F
)
for %%D in ("app\api\open" "app\api\playlists") do (
  if exist %%D rmdir /s /q %%D
)

rem --- make sure this folder points at the right GitHub repository ---
if not exist ".git" git init -q
git remote get-url origin >nul 2>nul
if errorlevel 1 (
  git remote add origin %REPO%
) else (
  git remote set-url origin %REPO%
)

echo Checking GitHub...
git fetch origin main
if errorlevel 1 (
  echo.
  echo Could not reach GitHub. Check your internet connection and GitHub sign-in.
  goto :fail
)

rem --- if this folder's git history doesn't match GitHub's, line it up ---
rem     (your files are NOT changed, only git's record of them)
git merge-base HEAD origin/main >nul 2>nul
if errorlevel 1 (
  echo Lining up this folder with GitHub. Your files are not changed.
  git reset -q origin/main
)
git branch -M main
git branch -q --set-upstream-to=origin/main main

echo.
git status --short
echo.
set "MSG="
set /p "MSG=Describe your change (or press Enter): "
if "%MSG%"=="" set "MSG=Update %date% %time:~0,5%"

git add -A
git commit -q -m "%MSG%"
if errorlevel 1 echo Nothing new to commit.

rem Get changes pushed from another PC first, then push.
git pull --rebase origin main
if errorlevel 1 (
  echo.
  echo Could not combine your changes with GitHub's.
  echo Run "git rebase --abort" in this folder, then ask for help.
  goto :fail
)
git push -u origin main
if errorlevel 1 (
  echo.
  echo Push failed. If a GitHub sign-in window opened, sign in and run this file again.
  goto :fail
)

echo.
echo ============================================================
echo  Done! Your changes are on GitHub.
echo  Vercel will update the website in a minute or two.
echo ============================================================
pause
exit /b 0

:fail
echo.
pause
exit /b 1
