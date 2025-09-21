@echo off
echo Creating essential files directory for GitHub push...

REM Create a new directory for essential files
mkdir github-upload

REM Copy essential directories
xcopy /E /I src github-upload\src
xcopy /E /I public github-upload\public

REM Copy essential files
copy package.json github-upload\
copy package-lock.json github-upload\
copy tsconfig.json github-upload\
copy vite.config.ts github-upload\
copy tailwind.config.js github-upload\
copy postcss.config.js github-upload\
copy index.html github-upload\
copy README.md github-upload\
copy CLIENT_PROGRESS_REPORT.md github-upload\
copy supabase-ai-solution.sql github-upload\
copy simplify-to-auth-users.sql github-upload\
copy .gitignore github-upload\

echo.
echo ✅ Essential files copied to 'github-upload' directory
echo.
echo 📁 Files ready for GitHub upload:
dir github-upload /B
echo.
echo 🚀 Next steps:
echo 1. Go to https://github.com/arsalanrs/Marketing-LLM--wrapper-USECMO
echo 2. Upload the contents of the 'github-upload' folder
echo 3. Commit with message: "Initial commit: USECMO.AI Marketing Strategy Coach"
echo.
pause
