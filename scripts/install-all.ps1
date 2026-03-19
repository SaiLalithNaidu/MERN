$root = Split-Path -Parent $PSScriptRoot
$projects = @("backend", "admin", "client")

foreach ($project in $projects) {
  Write-Host "Installing dependencies in $project..."
  Push-Location (Join-Path $root $project)
  npm install

  if ($LASTEXITCODE -ne 0) {
    Pop-Location
    throw "npm install failed in $project"
  }

  Pop-Location
}

Write-Host "Installed dependencies for backend, admin, and client."
