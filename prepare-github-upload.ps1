# PowerShell script to prepare files for GitHub upload
Write-Host "🚀 Preparing files for GitHub upload..." -ForegroundColor Green

# Create clean directory
$uploadDir = "github-upload"
if (Test-Path $uploadDir) {
    Remove-Item $uploadDir -Recurse -Force
}
New-Item -ItemType Directory -Path $uploadDir | Out-Null

Write-Host "📁 Copying essential files..." -ForegroundColor Yellow

# Copy essential directories
Copy-Item -Path "src" -Destination "$uploadDir\src" -Recurse
Copy-Item -Path "public" -Destination "$uploadDir\public" -Recurse

# Copy essential files
$essentialFiles = @(
    "package.json",
    "package-lock.json", 
    "tsconfig.json",
    "vite.config.ts",
    "tailwind.config.js",
    "postcss.config.js",
    "index.html",
    "README.md",
    "CLIENT_PROGRESS_REPORT.md",
    "supabase-ai-solution.sql",
    "simplify-to-auth-users.sql",
    ".gitignore"
)

foreach ($file in $essentialFiles) {
    if (Test-Path $file) {
        Copy-Item -Path $file -Destination "$uploadDir\$file"
        Write-Host "✅ Copied: $file" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Missing: $file" -ForegroundColor Yellow
    }
}

Write-Host "`n🎉 Files prepared successfully!" -ForegroundColor Green
Write-Host "📂 Upload directory: $uploadDir" -ForegroundColor Cyan
Write-Host "`n📋 Next steps:" -ForegroundColor Yellow
Write-Host "1. Go to: https://github.com/arsalanrs/Marketing-LLM--wrapper-USECMO" -ForegroundColor White
Write-Host "2. Click Add file → Upload files" -ForegroundColor White
Write-Host "3. Drag and drop ALL contents from the $uploadDir folder" -ForegroundColor White
Write-Host "4. Commit message: Initial commit: USECMO.AI Marketing Strategy Coach" -ForegroundColor White
Write-Host "5. Click Commit changes" -ForegroundColor White

Write-Host "`n📁 Files ready for upload:" -ForegroundColor Cyan
Get-ChildItem $uploadDir -Recurse | ForEach-Object {
    $relativePath = $_.FullName.Replace((Get-Location).Path + "\$uploadDir\", "")
    Write-Host "   $relativePath" -ForegroundColor Gray
}

Write-Host "`n✨ Your repository will be clean and professional!" -ForegroundColor Green
