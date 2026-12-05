# Harness init — Election Game. Builds the bundle and runs every gate.
# Usage (from the repo root):  powershell -File harness/init.ps1
Set-Location "$PSScriptRoot\..\game"
npm run build
if ($LASTEXITCODE -ne 0) { exit 1 }
npm run gate:all
if ($LASTEXITCODE -ne 0) { exit 1 }
Write-Host "Open game/index.html (or the root index.html) in a browser. ?seed=20160000 locks the seed."
